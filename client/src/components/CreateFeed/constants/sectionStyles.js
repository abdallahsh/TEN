export const UPWORK_COLORS = {
  primary: '#14a800',
  secondary: '#001e00',
  background: '#f2f7f2',
  border: '#e4ebe4',
  hover: '#3c8224'
};

export const sectionBaseStyle = {
  bg: "white",
  p: { base: 3, md: 6 },
  borderRadius: { base: "lg", md: "xl" },
  boxShadow: { base: "sm", md: "md" },
  borderWidth: "1px",
  borderColor: UPWORK_COLORS.border,
  mb: { base: 6, md: 10 },
  mx: { base: 0, md: "auto" },
  width: "100%",
  transition: "all 0.2s",
  _hover: {
    borderColor: UPWORK_COLORS.primary,
    boxShadow: { base: "sm", md: "lg" }
  }
};

export const sectionHeaderStyle = {
  direction: "row",
  align: "center",
  mb: { base: 4, md: 6 },
  p: { base: 3, md: 4 },
  bg: "gray.50",
  borderRadius: "md",
  border: "1px solid",
  borderColor: "gray.200",
  flexWrap: "wrap",
  position: "relative"
};

export const iconBaseStyle = {
  w: 6,
  h: 6,
  color: UPWORK_COLORS.primary
};

export const formControlStyle = {
  mb: { base: 5, md: 8 },
  "& label": {
    fontSize: { base: "sm", md: "md" },
    mb: 2,
    fontWeight: "semibold"
  },
  "& input, & select, & textarea": {
    fontSize: { base: "md", md: "md" },
    height: { base: "48px", md: "40px" },
    borderRadius: "md",
    borderColor: "gray.300",
    _focus: {
      borderColor: UPWORK_COLORS.primary,
      boxShadow: `0 0 0 1px ${UPWORK_COLORS.primary}`
    }
  },
  "& textarea": {
    minHeight: "80px",
    resize: "vertical"
  }
};

export const gridSpacing = {
  spacing: { base: 6, md: 8 } // Increased grid spacing
};

export const heroSectionStyle = {
  bg: "white",
  borderRadius: "xl",
  overflow: "hidden",
  position: "relative",
  height: { base: "350px", md: "500px", lg: "550px" }, // Increased heights
  mb: 4, // Reduced margin from 8 to 4
  boxShadow: "sm",
  borderWidth: "1px",
  borderColor: UPWORK_COLORS.border,
  w: "100%"
};
