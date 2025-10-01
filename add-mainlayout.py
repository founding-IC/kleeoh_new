#!/usr/bin/env python3
"""
Script to add MainLayout wrapper to React component files
"""

import re
import sys

def add_mainlayout(file_path):
    """Add MainLayout import and wrapper to a React component file"""

    try:
        with open(file_path, 'r') as f:
            content = f.read()

        # Check if MainLayout is already imported
        if 'MainLayout' in content:
            print(f"✓ {file_path} - Already has MainLayout")
            return True

        # Find the last import statement
        import_pattern = r"(import\s+.*?from\s+['\"].*?['\"];?\n)"
        imports = list(re.finditer(import_pattern, content, re.MULTILINE))

        if not imports:
            print(f"✗ {file_path} - No imports found")
            return False

        last_import = imports[-1]
        insert_pos = last_import.end()

        # Add MainLayout import
        mainlayout_import = "import { MainLayout } from '../../components/layout';\n"
        content = content[:insert_pos] + mainlayout_import + content[insert_pos:]

        # Find the main return statement (usually "return (" at the beginning of a line with 2 spaces indent)
        # Look for pattern: "  return (\n"
        return_pattern = r"(\n  return \(\n)"
        return_match = re.search(return_pattern, content)

        if not return_match:
            print(f"✗ {file_path} - Could not find main return statement")
            return False

        # Find the closing of the component (last ");" before "export default")
        export_pattern = r"\nexport default"
        export_match = re.search(export_pattern, content)

        if not export_match:
            print(f"✗ {file_path} - Could not find export statement")
            return False

        # Find the ");\n};" pattern before export
        closing_pattern = r"(\n  \);\n};)"
        closing_matches = list(re.finditer(closing_pattern, content[:export_match.start()]))

        if not closing_matches:
            print(f"✗ {file_path} - Could not find component closing")
            return False

        last_closing = closing_matches[-1]

        # Get the opening tag after "return ("
        opening_pos = return_match.end()

        # Insert <MainLayout> after "return ("
        content = content[:opening_pos] + "    <MainLayout>\n" + content[opening_pos:]

        # Adjust closing position due to inserted text
        adjustment = len("    <MainLayout>\n")
        closing_pos = last_closing.start() + adjustment

        # Insert </MainLayout> before the closing
        content = content[:closing_pos] + "    </MainLayout>\n" + content[closing_pos:]

        # Write back
        with open(file_path, 'w') as f:
            f.write(content)

        print(f"✓ {file_path} - MainLayout added successfully")
        return True

    except Exception as e:
        print(f"✗ {file_path} - Error: {str(e)}")
        return False

if __name__ == "__main__":
    files_to_fix = [
        # OPD
        "/Users/drdshah/Nisarg/code/kleeoh/kleeoh_new/client/src/pages/opd/OPDReturnPage.jsx",

        # IPD
        "/Users/drdshah/Nisarg/code/kleeoh/kleeoh_new/client/src/pages/ipd/IPDFinalBillPage.jsx",
        "/Users/drdshah/Nisarg/code/kleeoh/kleeoh_new/client/src/pages/ipd/IPDInterimBillPage.jsx",
        "/Users/drdshah/Nisarg/code/kleeoh/kleeoh_new/client/src/pages/ipd/IPDReceiptPage.jsx",
        "/Users/drdshah/Nisarg/code/kleeoh/kleeoh_new/client/src/pages/ipd/IPDReturnPage.jsx",
        "/Users/drdshah/Nisarg/code/kleeoh/kleeoh_new/client/src/pages/ipd/OTSheetPage.jsx",
        "/Users/drdshah/Nisarg/code/kleeoh/kleeoh_new/client/src/pages/ipd/RoomTransferPage.jsx",
        "/Users/drdshah/Nisarg/code/kleeoh/kleeoh_new/client/src/pages/ipd/TPAPage.jsx",

        # Doctor/Dental/Pharmacy
        "/Users/drdshah/Nisarg/code/kleeoh/kleeoh_new/client/src/pages/doctor/DiagnosisPage.jsx",
        "/Users/drdshah/Nisarg/code/kleeoh/kleeoh_new/client/src/pages/dental/ComprehensiveDentalPage.jsx",
        "/Users/drdshah/Nisarg/code/kleeoh/kleeoh_new/client/src/pages/dental/DentalProceduresPage.jsx",
        "/Users/drdshah/Nisarg/code/kleeoh/kleeoh_new/client/src/pages/pharmacy/EnhancedPharmacyWorkflow.jsx",
        "/Users/drdshah/Nisarg/code/kleeoh/kleeoh_new/client/src/pages/pharmacy/PharmacyInventoryPage.jsx",
    ]

    print("=" * 80)
    print("Adding MainLayout to React components")
    print("=" * 80)

    success_count = 0
    for file_path in files_to_fix:
        if add_mainlayout(file_path):
            success_count += 1

    print("=" * 80)
    print(f"Completed: {success_count}/{len(files_to_fix)} files updated successfully")
    print("=" * 80)
