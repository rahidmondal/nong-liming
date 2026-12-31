import { Page, PageHeader } from '@/components/Page';
import { SmartText } from '@/components/SmartText';
import { PracticeSaveButton } from '@/components/PracticeSaveButton';
import { card } from '@/lib/ui';

const SAMPLE_STORY = `กาลครั้งหนึ่งนานมาแล้ว มีเด็กผู้ชายคนหนึ่งชื่อ นิก เขาชอบไปโรงเรียนมาก
ทุกวันนิกจะตื่นเช้า กินข้าว แล้วเดินไปโรงเรียน
ที่โรงเรียน นิกได้เรียนหนังสือและเล่นสนุกกับเพื่อนๆ`;

export function ReadingPage() {
  return (
    <Page>
      <PageHeader
        back="/practice"
        title="Reading"
        description="Read a short story. Tap an underlined word to see what it means."
      />

      <main>
        <section className={`${card} p-6`}>
          <h2 className="text-xl font-bold font-sarabun mb-4">เรื่องของนิก (Nick's Story)</h2>
          <SmartText text={SAMPLE_STORY} className="text-2xl font-sarabun whitespace-pre-wrap" />
          <div className="mt-6">
            <PracticeSaveButton kind="reading" contentKey="nicks-story" label="Nick’s story" />
          </div>
        </section>
      </main>
    </Page>
  );
}
