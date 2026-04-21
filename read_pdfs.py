import PyPDF2

files = ['Researcify_AI_PRD.pdf', 'Researcify_Design_PRD.pdf', 'Researcify_Tech_Stack.pdf']

with open('pdf_content.md', 'w', encoding='utf-8') as out:
    for f in files:
        out.write(f'=== {f} ===\n')
        reader = PyPDF2.PdfReader(f)
        for page in reader.pages:
            text = page.extract_text()
            if text:
                out.write(text + '\n')
        out.write('\n')
    print("Done writing to pdf_content.md")
