import { useToolInfo } from "@/helpers.js";
import "@/index.css";
import { PubMap } from "./components/pub-map/pub-map.js";
import type { PubCardData } from "./components/pub-map/pub-types.js";


const MapPubs = () => {
  const { output, responseMetadata } = useToolInfo<"map-pubs">();

  console.log({ pubs: output?.pubs });

  const onCompare = (pubs: PubCardData[]) => {
    console.log(pubs);
  };

  return (
    <div className="w-full h-[600px]">
      <PubMap
        places={output?.pubs ?? []}
        onCompare={onCompare}
        googleMapsApiKey={responseMetadata?.googleMapsApiKey!}
      />
    </div>
  );
};

export default MapPubs;
