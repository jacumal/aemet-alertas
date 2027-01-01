"""Events for AEMET Alertas."""
from __future__ import annotations

from homeassistant.components.event import EventEntity

from .entity import AemetAlertEntity, area_slug
from .coordinator import referenced_ids


def meaningful_change(previous, current) -> bool:
    """Archive URL and publication metadata alone must not alert repeatedly."""
    ignored = {"source_url", "sent", "references", "phase"}
    one = {k: v for k, v in previous.as_dict().items() if k not in ignored}
    two = {k: v for k, v in current.as_dict().items() if k not in ignored}
    return one != two


class AemetAlertEvent(AemetAlertEntity, EventEntity):
    """Event entity for AEMET alert changes."""

    _attr_event_types = ["new_alert", "updated_alert", "ended_alert"]
    _attr_icon = "mdi:bell-alert"

    def __init__(self, coordinator) -> None:
        """Initialize the event entity."""
        super().__init__(coordinator)
        slug = area_slug(coordinator.area_name)
        self._attr_name = "Eventos de alertas"
        self._attr_unique_id = f"aemet_alertas_{slug}_event"
        self._seen: dict[str, object] = {}

    async def async_added_to_hass(self) -> None:
        """Initialize the previous alert state."""
        await super().async_added_to_hass()
        self._seen = {
            alert.key: alert for alert in (self.coordinator.data or [])
        }

    def _handle_coordinator_update(self) -> None:
        """Detect changes in the active alerts."""
        current = {
            alert.key: alert for alert in (self.coordinator.data or [])
        }

        replaced = set()
        for key, alert in current.items():
            previous = self._seen.get(key)
            if previous is None and alert.msg_type.casefold() == "update":
                refs = referenced_ids(alert)
                matches = {old_key for old_key, old in self._seen.items()
                           if old.identifier in refs and old.area_code == alert.area_code
                           and old.event_code == alert.event_code}
                if matches:
                    replaced.update(matches)
                    self._trigger_event("updated_alert", alert.as_dict())
                    continue
            if previous is None:
                self._trigger_event("new_alert", alert.as_dict())
            elif meaningful_change(previous, alert):
                self._trigger_event("updated_alert", alert.as_dict())

        for key in self._seen.keys() - current.keys() - replaced:
            self._trigger_event("ended_alert", self._seen[key].as_dict())

        self._seen = current
        super()._handle_coordinator_update()


async def async_setup_entry(hass, entry, async_add_entities):
    """Set up AEMET Alertas event entity."""
    async_add_entities([AemetAlertEvent(entry.runtime_data)])
