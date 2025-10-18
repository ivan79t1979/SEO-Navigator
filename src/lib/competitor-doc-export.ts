
import { Document, Packer, Paragraph, TextRun, HeadingLevel, Table, TableRow, TableCell, WidthType } from "docx";
import { GenerateCompetitorAnalysisOutput } from "@/ai/flows/generate-competitor-analysis";

export function createDocFromCompetitorAnalysis(data: GenerateCompetitorAnalysisOutput, domain: string): Document {
    const formatTitle = (key: string) => key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());
    
    const children: (Paragraph | Table)[] = [
        new Paragraph({
            text: `Competitor Analysis for ${domain}`,
            heading: HeadingLevel.TITLE,
        }),
        new Paragraph({
            text: "Top Competitors",
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 240, after: 120 }
        })
    ];
    
    const tableHeader = new TableRow({
        children: [
            new TableCell({ children: [new Paragraph({ text: "Domain", bold: true })], width: { size: 25, type: WidthType.PERCENTAGE } }),
            new TableCell({ children: [new Paragraph({ text: "Authority", bold: true })], width: { size: 15, type: WidthType.PERCENTAGE } }),
            new TableCell({ children: [new Paragraph({ text: "Keywords", bold: true })], width: { size: 15, type: WidthType.PERCENTAGE } }),
            new TableCell({ children: [new Paragraph({ text: "Backlinks", bold: true })], width: { size: 15, type: WidthType.PERCENTAGE } }),
            new TableCell({ children: [new Paragraph({ text: "Strategy", bold: true })], width: { size: 30, type: WidthType.PERCENTAGE } }),
        ],
    });

    const tableRows = data.competitors.map(c => new TableRow({
        children: [
            new TableCell({ children: [new Paragraph(c.domain)] }),
            new TableCell({ children: [new Paragraph(c.authority.toString())] }),
            new TableCell({ children: [new Paragraph(c.keywords.toLocaleString())] }),
            new TableCell({ children: [new Paragraph(c.backlinks.toLocaleString())] }),
            new TableCell({ children: [new Paragraph(c.strategy)] }),
        ]
    }));

    children.push(new Table({
        rows: [tableHeader, ...tableRows],
        width: {
            size: 100,
            type: WidthType.PERCENTAGE,
        },
    }));

    children.push(new Paragraph({
        text: "Actionable Steps to Compete",
        heading: HeadingLevel.HEADING_2,
        spacing: { before: 240, after: 120 }
    }));

    data.actionableSteps.forEach(step => {
        children.push(new Paragraph({
            text: step,
            bullet: { level: 0 },
            spacing: { after: 120 }
        }));
    });

    const doc = new Document({
        sections: [{
            properties: {},
            children: children,
        }],
         styles: {
            paragraphStyles: [
                {
                    id: "default",
                    name: "Default",
                    run: {
                        font: "Inter",
                        size: 22, // 11pt
                    },
                },
                 {
                    id: "Title",
                    name: "Title",
                    basedOn: "Default",
                    run: {
                        size: 52, // 26pt
                        bold: true,
                    },
                     paragraph: {
                        spacing: { after: 300 },
                    },
                },
                {
                    id: "Heading2",
                    name: "Heading 2",
                    basedOn: "Default",
                    run: {
                        size: 32, // 16pt
                        bold: true,
                    },
                     paragraph: {
                        spacing: { before: 240, after: 120 },
                    },
                },
            ]
         }
    });

    return doc;
}
