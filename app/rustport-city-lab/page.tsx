import { CityPreview } from "./CityPreview";

export default async function Page({searchParams}:{searchParams:Promise<{view?:string}>}) {
  const {view}=await searchParams;
  return <CityPreview view={view??"hall"} />;
}
