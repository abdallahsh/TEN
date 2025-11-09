export const UPWORK_COLORS = {
  primary: '#14a800',
  secondary: '#001e00',
  background: '#f2f7f2',
  border: '#e4ebe4',
  hover: '#3c8224'
};

export const sectionBaseStyle = {
  bg: "white",
  p: { base: 4, md: 6 },
  borderRadius: { base: "md", md: "lg" },
  boxShadow: "sm",
  borderWidth: "1px",
  borderColor: UPWORK_COLORS.border,
  mb: { base: 3, md: 6 },
  mx: { base: 0, md: "auto" },
  width: "100%",
};

export const sectionHeaderStyle = {
  direction: "row",
  align: "center",
  mb: { base: 4, md: 6 },
  p: { base: 3, md: 4 },
  bg: "gray.50",
  borderRadius: "md",
  flexWrap: "wrap"
};

export const iconBaseStyle = {
  w: 6,
  h: 6,
  color: UPWORK_COLORS.primary
};

export const formControlStyle = {
  mb: { base: 4, md: 6 },
  "& label": {
    fontSize: { base: "sm", md: "md" },
    mb: 2
  },
  "& input, & select": {
    fontSize: { base: "md", md: "md" },
    height: { base: "44px", md: "40px" },
    borderRadius: "md",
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
