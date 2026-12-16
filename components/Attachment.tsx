import { profile } from "@/lib/profile";
import Section from "./Section";
import CheckList from "./CheckList";

export default function Attachment() {
  return (
    <Section id="industry" eyebrow="05 · Industry" title="Industrial attachment">
      <CheckList items={profile.attachment} />
    </Section>
  );
}
