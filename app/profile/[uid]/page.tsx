import { ProfilePage } from "../../../components/profile/ProfilePage";

export default async function PublicProfile({ params }: { params: Promise<{ uid: string }> }) {
  const { uid } = await params;
  return <ProfilePage uid={uid} />;
}
