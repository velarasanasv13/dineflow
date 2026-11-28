import os
import zipfile

base_dir = r"C:\Users\Admin\.gemini\antigravity\scratch\dineflow"

def zip_folder(source_folder, output_zip_path, exclude_dirs):
    print(f"Creating {output_zip_path} from {source_folder}...")
    with zipfile.ZipFile(output_zip_path, 'w', zipfile.ZIP_DEFLATED) as zipf:
        for root, dirs, files in os.walk(source_folder):
            # Exclude specified directories
            dirs[:] = [d for d in dirs if d not in exclude_dirs]
            for file in files:
                file_path = os.path.join(root, file)
                # Compute relative path inside the zip file
                rel_path = os.path.relpath(file_path, source_folder)
                zipf.write(file_path, rel_path)
    size_mb = os.path.getsize(output_zip_path) / (1024 * 1024)
    print(f"Done: {output_zip_path} ({size_mb:.2f} MB)")

if __name__ == "__main__":
    backend_src = os.path.join(base_dir, "dineflow-backend")
    backend_zip = os.path.join(base_dir, "dineflow-backend.zip")
    zip_folder(backend_src, backend_zip, exclude_dirs={"target", ".git", ".idea"})

    frontend_src = os.path.join(base_dir, "dineflow-frontend")
    frontend_zip = os.path.join(base_dir, "dineflow-frontend.zip")
    zip_folder(frontend_src, frontend_zip, exclude_dirs={"node_modules", "dist", ".git", ".idea"})

    # Also make a combined full-stack zip
    complete_zip = os.path.join(base_dir, "dineflow-complete.zip")
    print(f"Creating {complete_zip}...")
    with zipfile.ZipFile(complete_zip, 'w', zipfile.ZIP_DEFLATED) as zipf:
        for subfolder, excludes in [(backend_src, {"target", ".git", ".idea"}), (frontend_src, {"node_modules", "dist", ".git", ".idea"})]:
            folder_name = os.path.basename(subfolder)
            for root, dirs, files in os.walk(subfolder):
                dirs[:] = [d for d in dirs if d not in excludes]
                for file in files:
                    file_path = os.path.join(root, file)
                    rel_path = os.path.join(folder_name, os.path.relpath(file_path, subfolder))
                    zipf.write(file_path, rel_path)
        # Add root starter scripts
        for script in ["start-dineflow.bat", "start-live-tunnel.bat"]:
            sp = os.path.join(base_dir, script)
            if os.path.exists(sp):
                zipf.write(sp, script)
    print(f"Done: {complete_zip} ({os.path.getsize(complete_zip) / (1024 * 1024):.2f} MB)")

