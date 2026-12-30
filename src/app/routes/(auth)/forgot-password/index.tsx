import { createFileRoute } from "@tanstack/react-router";
import ComingSoon from "@/shared/components/ComingSoon";

export const Route = createFileRoute('/(auth)/forgot-password/')({
    component: ComingSoon
})