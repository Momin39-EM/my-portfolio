import { profile } from "@/lib/profile";
import Section from "./Section";
import CheckList from "./CheckList";

export default function Activities() {
  return (
    <Section id="leadership" eyebrow="05 · Leadership" title="Leadership & activities">
      <CheckList items={profile.activities} />
    </Section>
  );
}
