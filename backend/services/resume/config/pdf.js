import {PDFParse} from "pdf-parse"
const extractText =async (buffer)=>{

    const pdf = new PDFParse({
        data:buffer
    })

    try {
        return (await pdf.getText()).text;
    } finally {
        await pdf.destroy();
    }
}

export default extractText



