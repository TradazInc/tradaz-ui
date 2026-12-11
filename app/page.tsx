import {
  HomePageMenu,
  HopePageMenuItem,
} from "@/components/shared/HomePageMenu";
import { PageContainer } from "@/components/shared/PageContainer";
import { PageItemContainer } from "@/components/shared/PageItemContainer";
import TradazLogo from "@/components/shared/TradazLogo";
import { ColorModeButton } from "@/components/ui/color-mode";
import {
  Box,
  Button,
  Container,
  Flex,
  HStack,
  Heading,
  Image,
  SimpleGrid,
  Spacer,
  Text,
  VStack,
} from "@chakra-ui/react";
import NextLink from "next/link";
import { FaGlobeAfrica, FaReadme } from "react-icons/fa";
import { GiReceiveMoney } from "react-icons/gi";
import { LuChevronDown, LuUsers } from "react-icons/lu";
import { MdOutlineInventory2, MdWorkOutline } from "react-icons/md";

export default function page() {
  return (
    <PageContainer p={8}>
      <PageItemContainer maxH={20}>
        <TradazLogo />
        <HomePageMenu data={solutionsMenuItems}>
          <Button variant={"ghost"}>
            Solutions <LuChevronDown />
          </Button>
        </HomePageMenu>
        <HomePageMenu data={companyMenuItems}>
          <Button variant={"ghost"}>
            Company <LuChevronDown />
          </Button>
        </HomePageMenu>

        <Spacer />

        <ColorModeButton rounded="full" />
        <Button variant={"outline"} size="sm" rounded="full" asChild>
          <NextLink href="/merchant/signin">Sign In</NextLink>
        </Button>
        <Button variant={"surface"} size="sm" rounded="full" asChild>
          <NextLink href="/merchant/signin">Sign Up</NextLink>
        </Button>
      </PageItemContainer>

      <PageItemContainer>
        <SimpleGrid
          columns={{ base: 1, md: 2 }}
          gap={10}
          alignItems="center"
          mb={24}
        >
          <VStack
            gap="6"
            alignItems={{ base: "center", md: "flex-start" }}
            textAlign={{ base: "center", md: "left" }}
          >
            <Heading
              as="h1"
              size="3xl"
              fontWeight="extrabold"
              letterSpacing="tight"
            >
              Welcome to{" "}
              <Text as="span" color="green.500">
                Tradaz
              </Text>
            </Heading>

            <Text fontSize="xl" color="fg.muted">
              A tailored e-commerce platform for business owners. Streamline
              your operations, manage your business, track sales and inventory
              and scale your growth seamlessly.
            </Text>
          </VStack>

          <Box w="full" display="flex" justifyContent="center">
            <Image
              src="/hero.png"
              alt="Tradaz hero image"
              objectFit="cover"
              maxH="450px"
              w="full"
            />
          </Box>
        </SimpleGrid>

        <Box as="section">
          <VStack gap="3" textAlign="center" mb={16}>
            <Heading as="h2" size="xl">
              How to Join
            </Heading>
            <Text color="fg.muted" fontSize="lg">
              Get your business up and running in three simple steps.
            </Text>
          </VStack>

          <SimpleGrid columns={{ base: 1, md: 3 }} gap="10">
            {steps.map((step) => (
              <Box
                key={step.id}
                bg="bg.panel"
                p={8}
                rounded="2xl"
                borderWidth="1px"
                borderColor="bg.emphasized"
                textAlign="center"
                transition="transform 0.2s ease"
                _hover={{ transform: "translateY(-5px)" }}
              >
                <Flex
                  w={14}
                  h={14}
                  mx="auto"
                  bg="green.500"
                  color="white"
                  rounded="full"
                  align="center"
                  justify="center"
                  fontSize="2xl"
                  fontWeight="bold"
                  mb={6}
                >
                  {step.id}
                </Flex>
                <Heading as="h3" size="md" mb={4}>
                  {step.title}
                </Heading>
                <Text color="fg.muted" lineHeight="tall">
                  {step.description}
                </Text>
              </Box>
            ))}
          </SimpleGrid>
        </Box>
      </PageItemContainer>

      <PageItemContainer>
        <Container maxW="container.lg">
          <Flex
            direction={{ base: "column", md: "row" }}
            justify="space-between"
            align="center"
            gap={4}
          >
            <TradazLogo />

            <Text color="fg.muted" fontSize="sm">
              © {new Date().getFullYear()} Tradaz. All rights reserved.
            </Text>

            <HStack gap={6}>
              <NextLink href="/terms">
                <Text
                  color="fg.muted"
                  fontSize="sm"
                  _hover={{ color: "green.500" }}
                >
                  Terms
                </Text>
              </NextLink>
              <NextLink href="/privacy">
                <Text
                  color="fg.muted"
                  fontSize="sm"
                  _hover={{ color: "green.500" }}
                >
                  Privacy
                </Text>
              </NextLink>
            </HStack>
          </Flex>
        </Container>
      </PageItemContainer>
    </PageContainer>
  );
}

const steps = [
  {
    id: 1,
    title: "Join",
    description: "Create your account in seconds to access the platform.",
  },
  {
    id: 2,
    title: "Create Business",
    description: "Register your business and set up its profile.",
  },
  {
    id: 3,
    title: "Create Branch",
    description: "Add your collections and start selling to your customers.",
  },
];

const solutionsMenuItems: HopePageMenuItem[] = [
  {
    icon: <FaGlobeAfrica />,
    title: "Sell Online",
    description: "Get a website, custom domains, run sales etc.",
    href: "/",
  },
  {
    icon: <GiReceiveMoney />,
    title: "Collect Payments",
    description: "Recieve Local and International payments for your business",
    href: "/",
  },
  {
    icon: <MdOutlineInventory2 />,
    title: "Manage Inventory",
    description: "Generate SKUs and manage products",
    href: "/",
  },
  {
    icon: <LuUsers />,
    title: "Manage Business Operations",
    description: "Manage Staff, Store locations and Expenses",
    href: "/",
  },
];

const companyMenuItems: HopePageMenuItem[] = [
  {
    icon: <FaReadme />,
    title: "About Us",
    description: "Learn why businesses choose Tradaz",
    href: "/",
  },
  {
    icon: <MdWorkOutline />,
    title: "Careers",
    description: "Build the future of E-commerce with us",
    href: "/",
  },
];
