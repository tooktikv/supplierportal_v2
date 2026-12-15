import { filePreviews } from "./docs";
import type { SrmProject } from "./srm";

function encodePdf(blob: Blob) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Unable to read the selected PDF."));
    reader.onload = () => resolve(String(reader.result).split(",")[1]);
    reader.readAsDataURL(blob);
  });
}

export async function submitSrmProject(supplierId: string, project: SrmProject) {
  const files = await Promise.all(project.files.map(async file => {
    if (!file.uid) return { name: file.name };
    const preview = filePreviews.get(file.uid);
    if (!preview) throw new Error("Please attach the PDF again before sending.");
    const blob = await (await fetch(preview)).blob();
    return { name: file.name, content: await encodePdf(blob) };
  }));
  const query = new URLSearchParams({ supplier: supplierId, action: "submit-project" });
  const response = await fetch(`http://localhost:5173/__cpf-srm-demo?${query}`, {
    method: "POST",
    body: JSON.stringify({
      id: project.id, name: project.name, kind: project.selectType, projectType: project.projectType,
      objective: project.objective, benefit: project.benefit, indicator: project.indicator,
      startDate: project.startDate, endDate: project.endDate, files,
    }),
  });
  if (!response.ok) throw new Error((await response.json().catch(() => null))?.error ?? "Unable to send the project to Sourcing.");
}
