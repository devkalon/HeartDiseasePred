import { ManagementLayout } from "@/components/layout/management-layout";
import { HospitalSummary } from "@/components/shared/hospital-summary";

export default function Page() {
  return <ManagementLayout><HospitalSummary report /></ManagementLayout>;
}
