export interface PubMarker extends google.maps.OverlayView {
  setSelected(selected: boolean): void;
}

const BASE_CLASSES =
  "absolute -translate-x-1/2 -translate-y-full w-10 h-10 p-1 flex items-center justify-center text-xl leading-none cursor-pointer select-none rounded-full shadow-card";
const UNSELECTED_CLASSES = ["bg-white/85", "border-2", "border-black"];
const SELECTED_CLASSES = ["bg-emphasis", "scale-[1.15]"];

function setClassesPresent(
  div: HTMLDivElement,
  classes: string[],
  present: boolean,
) {
  classes.forEach((className) => div.classList.toggle(className, present));
}

export function createPubMarkerOverlay(
  OverlayViewCtor: typeof google.maps.OverlayView,
  position: google.maps.LatLng,
  onSelect: () => void,
): PubMarker {
  class PubMarkerOverlay extends OverlayViewCtor implements PubMarker {
    private div: HTMLDivElement | null = null;

    onAdd() {
      const div = document.createElement("div");
      div.className = BASE_CLASSES;
      div.classList.add(...UNSELECTED_CLASSES);
      div.textContent = "🍺";
      div.setAttribute("role", "button");
      div.setAttribute("aria-label", "Show pub details");
      div.addEventListener("click", (event) => {
        event.stopPropagation();
        onSelect();
      });

      this.div = div;
      this.getPanes()?.overlayMouseTarget.appendChild(div);
    }

    draw() {
      if (!this.div) return;
      const point = this.getProjection().fromLatLngToDivPixel(position);
      if (!point) return;
      this.div.style.left = `${point.x}px`;
      this.div.style.top = `${point.y}px`;
    }

    onRemove() {
      this.div?.remove();
      this.div = null;
    }

    setSelected(selected: boolean) {
      if (!this.div) return;
      setClassesPresent(this.div, SELECTED_CLASSES, selected);
      setClassesPresent(this.div, UNSELECTED_CLASSES, !selected);
    }
  }

  return new PubMarkerOverlay();
}
