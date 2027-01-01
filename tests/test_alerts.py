from dataclasses import replace
from datetime import datetime, timedelta, timezone
from types import SimpleNamespace
import io
import tarfile

import pytest

from custom_components.aemet_alertas.coordinator import (
    Alert, alert_phase, _is_current_alert, parse_cap, _read_archive,
    AemetAlertasCoordinator, alert_attributes, referenced_ids,
)
from custom_components.aemet_alertas import _bundled_resource, _async_sync_resources

NOW = datetime.now(timezone.utc)
def fmt(x): return x.isoformat()
def alert(**kw):
    base = Alert(identifier="one", references="", status="Actual", msg_type="Alert", sent=fmt(NOW),
                 effective=fmt(NOW), onset=fmt(NOW - timedelta(hours=1)), expires=fmt(NOW+timedelta(hours=1)),
                 severity="Severe", level="orange", event="Vientos", event_code="VI", headline="Viento",
                 description="Rachas", instruction="Consultar", certainty="Likely", urgency="Future",
                 area_desc="Zona de prueba", area_code="A1", parameter="RM;Rachas máximas;90 km/h",
                 probability="40%-70%", source_url="https://aemet.es/alert.xml")
    return replace(base, **kw)


@pytest.mark.parametrize("delta_start,delta_end,expected",[
    (-1, 1, "active"), (1, 3, "upcoming"), (-3,-1,"ended"), (0,1,"active"), (0,0,"ended"), (3,1,"unknown"),
])
def test_phase(delta_start,delta_end,expected):
    a=alert(onset=fmt(NOW+timedelta(hours=delta_start)),expires=fmt(NOW+timedelta(hours=delta_end)))
    assert alert_phase(a,NOW)==expected
    assert _is_current_alert(a,NOW)==(expected!="ended")


def test_unknown_dates():
    assert alert_phase(alert(onset="",effective="",expires=""),NOW)=="unknown"
    assert alert_phase(alert(onset="2027-01-01T10:00:00",effective="",expires=""),NOW)=="unknown"
    assert _is_current_alert(alert(onset="",effective="",expires=""),NOW)
    assert not _is_current_alert(alert(status="Test"), NOW)
    assert not _is_current_alert(alert(msg_type="Cancel"), NOW)


def test_caps_and_filter():
    c=SimpleNamespace(severities=["orange","yellow","red"],events=["all"])
    original=alert()
    updated=alert(identifier="two",msg_type="Update",references=f"sender,one,{fmt(NOW)}")
    yellow=alert(identifier="three",level="yellow",onset=fmt(NOW+timedelta(minutes=30)))
    assert referenced_ids(updated)=={"one"}
    filtered=AemetAlertasCoordinator._filter_alerts(c,[original,updated,yellow,yellow])
    assert [a.identifier for a in filtered]==["two","three"]
    cancelled=alert(identifier="cancel",msg_type="Cancel",references=f"sender,two,{fmt(NOW)}")
    assert [a.identifier for a in AemetAlertasCoordinator._filter_alerts(c,[original,updated,yellow,cancelled])]==["three"]
    info=alert_attributes(filtered,fmt(NOW))
    assert info["avisos_en_curso"]==1 and info["avisos_previstos"]==1
    assert info["ultima_consulta_correcta"]==fmt(NOW)
    assert filtered[0].as_dict()["phase"]=="active"


def test_cancel_without_info():
    xml=b'<alert xmlns="urn:oasis:names:tc:emergency:cap:1.2"><identifier>cancel</identifier><status>Actual</status><msgType>Cancel</msgType><references>sender,one,2027-01-01T10:00:00+01:00</references></alert>'
    cancel=parse_cap(xml)[0]
    assert referenced_ids(cancel)=={"one"}
    c=SimpleNamespace(severities=["orange"],events=["all"])
    assert AemetAlertasCoordinator._filter_alerts(c,[alert(),cancel])==[]


def test_cap_parse():
    xml=f'''<alert xmlns="urn:oasis:names:tc:emergency:cap:1.2"><identifier>one</identifier><status>Actual</status><msgType>Alert</msgType><sent>{fmt(NOW)}</sent><info><language>es-ES</language><severity>Moderate</severity><event>Viento</event><onset>{fmt(NOW)}</onset><expires>{fmt(NOW+timedelta(hours=4))}</expires><eventCode><valueName>AEMET-Meteoalerta fenómeno</valueName><value>VI</value></eventCode><parameter><valueName>AEMET-Meteoalerta nivel</valueName><value>Naranja</value></parameter><parameter><valueName>AEMET-Meteoalerta parametro</valueName><value>RM;Rachas máximas;90 km/h</value></parameter><area><areaDesc>Zona</areaDesc><geocode><valueName>AEMET-Meteoalerta zona</valueName><value>A1</value></geocode></area></info></alert>'''
    x=parse_cap(xml.encode())[0]
    assert x.level=="orange" and x.event_code=="VI" and x.parameter.endswith("90 km/h") and x.area_code=="A1"
    with pytest.raises(ValueError): parse_cap(b"<html/>")


def test_partial_archive_is_not_clear():
    buff=io.BytesIO()
    with tarfile.open(fileobj=buff,mode="w:gz") as t:
        invalid=b"<alert"
        member=tarfile.TarInfo("bad.xml");member.size=len(invalid)
        t.addfile(member,io.BytesIO(invalid))
    with pytest.raises(ValueError): _read_archive(buff.getvalue(),"https://aemet.es/example.tar.gz")


@pytest.mark.asyncio
async def test_partial_atom_never_silent_clear():
    async def get(url): raise TimeoutError("failed")
    c=SimpleNamespace(area_url="https://aemet.es/feed", _get=get)
    atom=b'<feed xmlns="http://www.w3.org/2005/Atom"><entry><link href="warning.xml"/></entry></feed>'
    with pytest.raises(TimeoutError): await AemetAlertasCoordinator._read_atom(c,atom)
    with pytest.raises(ValueError): await AemetAlertasCoordinator._read_atom(c,b"<html/>")
    empty=b'<feed xmlns="http://www.w3.org/2005/Atom"></feed>'
    assert await AemetAlertasCoordinator._read_atom(c,empty)==[]


@pytest.mark.parametrize("url,matched",[
    ("/aemet_alertas/aemet-alertas-card.js",True),
    ("/aemet_alertas/aemet-alertas-card-responsive.js?v=1.0.6",True),
    ("/aemet_alertas/releases/v1.0.7/aemet-alertas-card-responsive.js",True),
    ("/local/community/aemet-alertas-card/aemet-alertas-card.js",False),
    ("https://example.com/aemet_alertas/aemet-alertas-card.js",False),
    ("/aemet_alertas/aemet-alertas-card-core.js",False),
    ("/aemet_alertas/aemet-alertas-card.js#x",False),
])
def test_resource_matching(url,matched):
    assert _bundled_resource(url)==matched


@pytest.mark.asyncio
async def test_resource_migration():
    from homeassistant.components.frontend import DATA_EXTRA_MODULE_URL
    from homeassistant.components.lovelace.const import LOVELACE_DATA, MODE_STORAGE
    target="/aemet_alertas/releases/v1.0.7/aemet-alertas-card-responsive.js"
    class Resources:
        def __init__(self):
            self.items=[{"id":"a","url":"/aemet_alertas/aemet-alertas-card.js","type":"module"},{"id":"b","url":"/aemet_alertas/aemet-alertas-card-responsive.js?v=1.0.6","type":"module"},{"id":"c","url":"/local/other.js","type":"module"}]
        async def async_get_info(self): return {}
        def async_items(self): return self.items
        async def async_update_item(self,id,data):
            next(x for x in self.items if x["id"]==id).update(data)
        async def async_delete_item(self,id):self.items=[x for x in self.items if x["id"]!=id]
    res=Resources(); lovelace=SimpleNamespace(resources=res,resource_mode=MODE_STORAGE)
    hass=SimpleNamespace(data={DATA_EXTRA_MODULE_URL:set(),LOVELACE_DATA:lovelace})
    await _async_sync_resources(hass,target)
    await _async_sync_resources(hass,target)
    assert res.items==[{"id":"a","url":target,"type":"module"},{"id":"c","url":"/local/other.js","type":"module"}]

@pytest.mark.asyncio
async def test_real_ha_storage_collection_migrates_once(tmp_path):
    from homeassistant.core import HomeAssistant
    from homeassistant.components.frontend import DATA_EXTRA_MODULE_URL
    from homeassistant.components.lovelace.const import LOVELACE_DATA, MODE_STORAGE
    from homeassistant.components.lovelace.dashboard import LovelaceStorage
    from homeassistant.components.lovelace.resources import ResourceStorageCollection
    hass=HomeAssistant(str(tmp_path))
    coll=ResourceStorageCollection(hass,LovelaceStorage(hass,None))
    await coll.async_get_info()
    a=await coll.async_create_item({"url":"/aemet_alertas/aemet-alertas-card.js","res_type":"module"})
    await coll.async_create_item({"url":"/aemet_alertas/aemet-alertas-card-responsive.js?v=1.0.6","res_type":"module"})
    b=await coll.async_create_item({"url":"/local/other.js","res_type":"module"})
    hass.data[LOVELACE_DATA]=SimpleNamespace(resources=coll,resource_mode=MODE_STORAGE)
    hass.data[DATA_EXTRA_MODULE_URL]=set()
    url="/aemet_alertas/releases/v1.0.7/aemet-alertas-card-responsive.js"
    await _async_sync_resources(hass,url)
    await _async_sync_resources(hass,url)
    by_id={item["id"]:item for item in coll.async_items()}
    assert set(by_id)=={a["id"],b["id"]}
    assert by_id[a["id"]]["url"]==url
    assert by_id[b["id"]]["url"]=="/local/other.js"


def test_archive_url_change_is_not_new_warning():
    from custom_components.aemet_alertas.event import meaningful_change
    original=alert()
    assert not meaningful_change(original, replace(original,source_url="https://aemet.es/next.tar.gz"))
    assert not meaningful_change(original, replace(original,sent=fmt(NOW+timedelta(seconds=30))))
    assert meaningful_change(original, replace(original,level="red"))
    assert meaningful_change(original, replace(original,expires=fmt(NOW+timedelta(hours=2))))
