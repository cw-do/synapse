import { Chip } from "@/components/ui/chip";

type TabRowProps = {
  items: string[];
  activeIndex?: number;
};

export function TabRow({ items, activeIndex = 0 }: TabRowProps) {
  return (
    <div className="flex flex-wrap gap-3">
      {items.map((item, index) => (
        <Chip key={item} active={index === activeIndex}>
          {item}
        </Chip>
      ))}
    </div>
  );
}
