export default function StatusPill({ published }: { published: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium ${
        published ? "bg-[#EAF5EC] text-[#1E6B34]" : "bg-[#F1E9DD] text-[#7A6F65]"
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          published ? "bg-[#2E9A4F]" : "bg-[#A89B8D]"
        }`}
      />
      {published ? "Terbit" : "Draf"}
    </span>
  );
}