export default function AmberPeriods({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\.)/g).map((part, index) =>
        part === "." ? (
          <span key={index} className="text-[#ffa62b]">.</span>
        ) : (
          part
        ),
      )}
    </>
  );
}
