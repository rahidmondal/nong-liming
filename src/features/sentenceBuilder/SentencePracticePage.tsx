import { Page, PageHeader } from '@/components/Page';
import { SentenceBuilder } from './SentenceBuilder';

export function SentencePracticePage() {
  return (
    <Page>
      <PageHeader
        back="/practice"
        title="Sentence practice"
        description="Tap words to build a sentence, then hear it spoken. Tap a word in your sentence to take it out."
      />
      <main>
        <SentenceBuilder />
      </main>
    </Page>
  );
}
