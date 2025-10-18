import { Document, Packer, Paragraph, TextRun, HeadingLevel } from "docx";
import { GenerateOnPageSeoRecommendationsOutput } from "@/app/on-page-audit/actions";

export function createDocFromAudit(data: GenerateOnPageSeoRecommendationsOutput, domain: string): Document {
    const formatTitle = (key: string) => key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());
    
    const children = [
        new Paragraph({
            text: `SEO Audit Results for ${domain}`,
            heading: HeadingLevel.TITLE,
        }),
    ];

    for (const [key, value] of Object.entries(data)) {
        children.push(new Paragraph({
            text: formatTitle(key),
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 240, after: 120 }
        }));
        const paragraphs = value.split('\n').filter(p => p.trim() !== '');
        paragraphs.forEach(p => {
            children.push(new Paragraph({
                children: [new TextRun(p)],
                spacing: { after: 120 }
            }));
        });
    }

    const doc = new Document({
        sections: [{
            properties: {},
            children: children,
        }],
    });

    return doc;
}
