import ComingSoon from "@/shared/components/ComingSoon";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute('/(errors)/401')({
    component: ComingSoon
})