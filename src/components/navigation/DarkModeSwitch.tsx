import { Switch } from "@heroui/react";
import { MoonIcon } from "@phosphor-icons/react";

import { useTheme } from "#/hooks/useTheme";

const DarkModeSwitch = () => {
  const { theme, setTheme } = useTheme();

  return (
    <Switch
      isSelected={theme === "dark"}
      onChange={(isSelected) => setTheme(isSelected ? "dark" : "light")}
      className="h-11 justify-center rounded-bf-md px-3 hover:bg-bf-surface-hover"
    >
      <Switch.Content className="w-full gap-3 text-bf-button text-bf-ink-muted">
        <MoonIcon size={20} aria-hidden />
        <span className="flex-1">Dark mode</span>
        <Switch.Control>
          <Switch.Thumb />
        </Switch.Control>
      </Switch.Content>
    </Switch>
  );
};

export default DarkModeSwitch;
