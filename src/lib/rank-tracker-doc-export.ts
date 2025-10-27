
import { Document, Packer, Paragraph, TextRun, HeadingLevel, Table, TableRow, TableCell, WidthType } from "docx";
import { RankTrackingFormState, RankTrackingResultWithChange } from "@/app/rank-tracker/actions";

export function createDocFromRankTracker(data: NonNullable<RankTrackingFormState['data']>, sortedResults: RankTrackingResultWithChange[]): Document {
    
    const getChangeText = (change: number | null) => {
        if (change === null) return 'N/A';
        if (change === 101 || change === -101) return 'New/Dropped';
        return (change > 0 ? '+' : '') + change.toString();
    };

    const children: (Paragraph | Table)[] = [
        new Paragraph({
            text: `Rank Tracking for ${data.domain}`,
            heading: HeadingLevel.TITLE,
        }),
        new Paragraph({
            spacing: { after: 240 }
        })
    ];
    
    const tableHeader = new TableRow({
        children: [
            new TableCell({ children: [new Paragraph({ text: "Keyword", bold: true })], width: { size: 30, type: WidthType.PERCENTAGE } }),
            new TableCell({ children: [new Paragraph({ text: "URL", bold: true })], width: { size: 45, type: WidthType.PERCENTAGE } }),
            new TableCell({ children: [new Paragraph({ text: "Position", bold: true })], width: { size: 15, type: WidthType.PERCENTAGE } }),
            new TableCell({ children: [new Paragraph({ text: "Change", bold: true })], width: { size: 10, type: WidthType.PERCENTAGE } }),
        ],
    });

    const tableRows = sortedResults.map(r => new TableRow({
        children: [
            new TableCell({ children: [new Paragraph(r.keyword)] }),
            new TableCell({ children: [new Paragraph(r.url || 'N/A')] }),
            new TableCell({ children: [new Paragraph(r.position?.toString() ?? 'N/A')] }),
            new TableCell({ children: [new Paragraph(getChangeText(r.change))] }),
        ]
    }));

    children.push(new Table({
        rows: [tableHeader, ...tableRows],
        width: {
            size: 100,
            type: WidthType.PERCENTAGE,
        },
    }));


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
            ]
         }
    });

    return doc;
}

    