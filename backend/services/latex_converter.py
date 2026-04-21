import re

def markdown_to_latex(markdown_content: str, title: str = "Researcify AI Report") -> str:
    """
    Convert markdown content to a LaTeX document.
    Handles headers, bold, italics, lists, and image placeholders.
    """
    # Escaping common LaTeX special characters (simplified)
    # latex = markdown_content.replace("\\", "\\textbackslash ").replace("_", "\\_").replace("%", "\\%").replace("$", "\\$")
    latex = markdown_content # Keep it simple for now, refine below
    
    # Headers
    latex = re.sub(r'^# (.*)$', r'\\section{\1}', latex, flags=re.MULTILINE)
    latex = re.sub(r'^## (.*)$', r'\\subsection{\1}', latex, flags=re.MULTILINE)
    latex = re.sub(r'^### (.*)$', r'\\subsubsection{\1}', latex, flags=re.MULTILINE)
    
    # Bold and Italic
    latex = re.sub(r'\*\*(.*?)\*\*', r'\\textbf{\1}', latex)
    latex = re.sub(r'\*(.*?)\*', r'\\textit{\1}', latex)
    
    # Lists (Simple conversion, might need better handling for nested lists)
    latex = re.sub(r'^\s*[-*+]\s+(.*)$', r'\\item \1', latex, flags=re.MULTILINE)
    # Wrap items in itemize
    # This is a bit tricky with regex, we'll do a pass to wrap blocks
    lines = latex.split('\n')
    new_lines = []
    in_list = False
    for line in lines:
        if line.startswith('\\item'):
            if not in_list:
                new_lines.append('\\begin{itemize}')
                in_list = True
            new_lines.append(line)
        else:
            if in_list:
                new_lines.append('\\end{itemize}')
                in_list = False
            new_lines.append(line)
    if in_list:
        new_lines.append('\\end{itemize}')
    latex = '\n'.join(new_lines)

    # Image placeholders (Standard Markdown: ![alt](url) OR bracketed [Insert Image: description])
    # 1. Standard Markdown
    latex = re.sub(r'!\[(.*?)\]\((.*?)\)', r'\n\\begin{figure}[ht]\n\\centering\n\\fbox{\\parbox{0.8\\textwidth}{\\centering \\vspace{2cm} \\textbf{IMAGE REQUIRED} \\\\ \1 \\vspace{2cm}}}\n\\caption{\1}\n\\end{figure}\n', latex)
    
    # 2. Bracketed Placeholders [Image: description] or [Insert Image: description]
    latex = re.sub(r'\[(?:Insert\s+)?Image:\s*(.*?)\]', r'\n\\begin{figure}[ht]\n\\centering\n\\fbox{\\parbox{0.8\\textwidth}{\\centering \\vspace{2cm} \\textbf{IMAGE REQUIRED} \\\\ \1 \\vspace{2cm}}}\n\\caption{\1}\n\\end{figure}\n', latex, flags=re.IGNORECASE)
    
    # 3. Textual markers like "REQUIRED IMAGE: description"
    latex = re.sub(r'REQUIRED IMAGE:\s*(.*?)(?:\n|$)', r'\n\\begin{figure}[ht]\n\\centering\n\\fbox{\\parbox{0.8\\textwidth}{\\centering \\vspace{2cm} \\textbf{IMAGE REQUIRED} \\\\ \1 \\vspace{2cm}}}\n\\caption{\1}\n\\end{figure}\n', latex, flags=re.IGNORECASE)
    
    # Final full document wrap
    full_latex = f"""\\documentclass{{article}}
\\usepackage[utf8]{{inputenc}}
\\usepackage{{amsmath}}
\\usepackage{{graphicx}}
\\usepackage{{hyperref}}

\\title{{{title}}}
\\author{{Researcify AI}}
\\date{{\\today}}

\\begin{{document}}

\\maketitle

{latex}

\\end{{document}}
"""
    return full_latex
