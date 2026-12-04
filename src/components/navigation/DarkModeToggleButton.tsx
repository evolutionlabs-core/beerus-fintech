import { ToggleButton } from "@heroui/react";
import { MoonIcon } from "@phosphor-icons/react";

import { useTheme } from "#/hooks/useTheme";

const DarkModeToggleButton = () => {
  const { theme, setTheme } = useTheme();

  return (
    <ToggleButton
      isIconOnly
      size="lg"
      aria-label="Dark mode"
      isSelected={theme === "dark"}
      onChange={(isSelected) => setTheme(isSelected ? "dark" : "light")}
    >
      <MoonIcon size={20} aria-hidden />
    </ToggleButton>
  );
};

export default DarkModeToggleButton;
