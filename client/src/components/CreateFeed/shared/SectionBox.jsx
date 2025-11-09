import { Box } from '@chakra-ui/react';

export const SectionBox = ({ children }) => (
    <Box
        w="100vw"
        bg="white"
        p={1}//what is that?
        borderRadius="5"
        boxShadow="md"
        borderWidth="1px"
        borderColor="gray.200"
        mb={10}
        position="relative"
        left="50%"
        right="50%"
        marginLeft="-50vw"
        marginRight="-50vw"
    >
        {children}
    </Box>
);
