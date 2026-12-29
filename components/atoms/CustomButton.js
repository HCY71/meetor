import { forwardRef } from "react";
import { Button } from "@chakra-ui/react";

// Shared by every control that shrinks while it is pressed
export const pressEffect = {
  // Without its own layer the text is redrawn when the shrinking starts and
  // stops, and visibly jumps between blurred and sharp
  willChange: "transform",
  _active: {
    transform: "scale(.97)",
    // Covers the edge the button shrinks away from. A pointer there would
    // otherwise be outside the button on release, and the click would be lost
    _after: { content: '""', pos: "absolute", inset: "-2%" },
  },
};

const CustomButton = forwardRef(({ children, ghost, ...props }, ref) => {
  if (ghost)
    return (
      <Button
        bg={"transparent"}
        color="ink.primary"
        borderWidth="1px"
        borderStyle="solid"
        borderColor="ink.primary"
        _hover={{
          bg: "bg.track",
        }}
        {...pressEffect}
        ref={ref}
        {...props}
      >
        {children}
      </Button>
    );
  return (
    <Button
      bg="ink.primary"
      color="ink.inverted"
      // v3's solid variant carries a transparent 1px border so it lines
      // up with outlined buttons; v2's did not, and the extra 2px widens
      // every filled button
      borderWidth="0"
      _hover={{
        bg: "ink.hover",
      }}
      {...pressEffect}
      ref={ref}
      {...props}
    >
      {children}
    </Button>
  );
});

CustomButton.displayName = "CustomButton";

export default CustomButton;
