import { useParams } from 'react-router';
import { EmptyState } from '@/ui/EmptyState';
import { PageHeader } from '@/ui/PageHeader';
import { TemplateEditor } from '../components/TemplateEditor';
import { useTemplate } from '../hooks/useTemplates';

export function TemplateEditorPage() {
  const { id } = useParams();
  const template = useTemplate(id);

  if (!id) return <TemplateEditor initial={{ name: '', exercises: [] }} backTo="/workout" />;
  if (template === undefined) return null; // loading
  if (template === null) {
    return (
      <>
        <PageHeader title="Edit template" backTo="/workout" />
        <EmptyState>This template no longer exists.</EmptyState>
      </>
    );
  }
  return (
    <TemplateEditor
      key={template.id}
      initial={{ id: template.id, name: template.name, exercises: template.exercises }}
      backTo={`/templates/${template.id}`}
    />
  );
}
