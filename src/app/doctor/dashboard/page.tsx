import { DoctorLayout } from "@/components/layout/doctor-layout";
import { Roster } from "@/components/doctor/roster";

export default function Page() {
  return <DoctorLayout><Roster overview /></DoctorLayout>;
}
