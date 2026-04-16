export function ToggleSwitch({
  checked,
}: {
  checked: boolean;
}) {
  return (
    <div
      className={`relative shrink-0 box-content h-[14px] w-[26px] rounded-full p-[2px] transition-colors duration-200 ${
        checked ? "bg-an-primary-color" : "bg-foreground/20"
      }`}
    >
      <div
        className={`absolute top-[2px] left-[2px] w-[14px] h-[14px] rounded-full bg-white transition-transform duration-200 ease-out ${
          checked ? "translate-x-3" : "translate-x-0"
        }`}
      />
    </div>
  );
}
