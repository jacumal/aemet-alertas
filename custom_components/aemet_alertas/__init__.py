"""AEMET Alertas integration."""
from __future__ import annotations

import logging
from pathlib import Path
import re
from urllib.parse import urlsplit

from homeassistant.components.http import StaticPathConfig
from homeassistant.components.frontend import DATA_EXTRA_MODULE_URL, add_extra_js_url, remove_extra_js_url
from homeassistant.components.lovelace.const import LOVELACE_DATA, MODE_STORAGE
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import Platform
from homeassistant.core import HomeAssistant
from homeassistant.helpers.aiohttp_client import async_get_clientsession
from homeassistant.helpers.typing import ConfigType
from homeassistant.loader import async_get_integration

from .const import DOMAIN
from .coordinator import AemetAlertasCoordinator

_LOGGER = logging.getLogger(__name__)
CARD_DIR = Path(__file__).parent / "www"
ENTRY_FILES = ("aemet-alertas-card-responsive.js", "aemet-alertas-card.js")
MODULE_FILES = (*ENTRY_FILES, "aemet-alertas-card-core.js", "aemet-alertas-card-editor.js")
_VERSIONED = re.compile(r"/aemet_alertas/releases/v\d+\.\d+\.\d+(?:-(?:alpha|beta|rc)[.\d]+)?/(?:aemet-alertas-card(?:-responsive)?\.js)")
PLATFORMS: list[Platform] = [Platform.BINARY_SENSOR, Platform.SENSOR, Platform.EVENT]


def _bundled_resource(url: object) -> bool:
    """Match only known local bundled entry points, not separate HACS installs."""
    if not isinstance(url, str):
        return False
    try:
        parts = urlsplit(url)
    except ValueError:
        return False
    return (not parts.scheme and not parts.netloc and not parts.fragment
            and (parts.path in {f"/aemet_alertas/{name}" for name in ENTRY_FILES}
                 or _VERSIONED.fullmatch(parts.path) is not None))


async def _async_sync_resources(hass: HomeAssistant, module_url: str) -> None:
    """Migrate UI-managed legacy resources in place, keep YAML untouched."""
    if DATA_EXTRA_MODULE_URL not in hass.data:
        return
    lovelace = hass.data.get(LOVELACE_DATA)
    if lovelace is None:
        return
    try:
        resources = lovelace.resources
        if lovelace.resource_mode != MODE_STORAGE:
            if any(_bundled_resource(item.get("url")) and item.get("url") != module_url
                   for item in resources.async_items()):
                _LOGGER.warning("AEMET Alertas loads its card automatically; remove the obsolete manual YAML resource")
            return
        await resources.async_get_info()
        matches = [item for item in resources.async_items()
                   if item.get("type") == "module" and _bundled_resource(item.get("url"))
                   and isinstance(item.get("id"), str)]
        if matches:
            # Preserve one resource ID and remove only redundant bundled module
            # rows once the current module is registered. Never touch other
            # resources (including the separate legacy HACS plugin).
            keep = next((item for item in matches if item["url"] == module_url), matches[0])
            if keep["url"] != module_url:
                await resources.async_update_item(keep["id"], {"url": module_url})
            for item in matches:
                if item["id"] != keep["id"]:
                    await resources.async_delete_item(item["id"])
    except Exception:
        _LOGGER.warning("Could not migrate a legacy AEMET resource; the current module remains available", exc_info=True)


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    """Register stable and release-specific frontend routes once."""
    version = str((await async_get_integration(hass, DOMAIN)).version)
    release_root = f"/aemet_alertas/releases/v{version}"
    url = f"{release_root}/{ENTRY_FILES[0]}"
    hass.data.setdefault(DOMAIN, {})["module_url"] = url
    await hass.http.async_register_static_paths([
        StaticPathConfig(f"{root}/{name}", str(CARD_DIR / name), False)
        for root in ("/aemet_alertas", release_root)
        for name in MODULE_FILES
    ])
    await _async_sync_resources(hass, url)
    return True


async def async_update_options(hass: HomeAssistant, entry: ConfigEntry) -> None:
    await hass.config_entries.async_reload(entry.entry_id)


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    coordinator = AemetAlertasCoordinator(hass, async_get_clientsession(hass), entry.data, entry.options)
    await coordinator.async_config_entry_first_refresh()
    entry.runtime_data = coordinator
    entry.async_on_unload(entry.add_update_listener(async_update_options))
    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    if DATA_EXTRA_MODULE_URL in hass.data:
        entries = hass.data[DOMAIN].setdefault("frontend_entries", set())
        if not entries:
            add_extra_js_url(hass, hass.data[DOMAIN]["module_url"])
        entries.add(entry.entry_id)
    return True


async def async_unload_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    result = await hass.config_entries.async_unload_platforms(entry, PLATFORMS)
    if result:
        entries = hass.data.get(DOMAIN, {}).get("frontend_entries", set())
        if entry.entry_id in entries:
            entries.discard(entry.entry_id)
            if not entries and DATA_EXTRA_MODULE_URL in hass.data:
                remove_extra_js_url(hass, hass.data[DOMAIN]["module_url"])
    return result
