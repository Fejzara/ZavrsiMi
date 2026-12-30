export default function MapboxTokenHint() {
  return (
    <div className="flex h-full min-h-[12rem] w-full flex-col items-center justify-center gap-2 rounded-xl bg-base-300 px-4 text-center text-sm text-base-content/60">
      <span>Nedostaje Mapbox token.</span>
      <span>
        U <code className="rounded bg-base-200 px-1.5 py-0.5 text-xs">frontend/.env</code> dodaj{" "}
        <code className="rounded bg-base-200 px-1.5 py-0.5 text-xs">VITE_MAPBOX_ACCESS_TOKEN</code>{" "}
        (besplatno na account.mapbox.com).
      </span>
    </div>
  );
}
