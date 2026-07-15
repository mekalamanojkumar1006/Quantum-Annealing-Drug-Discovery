/**
 * Backend Database module for persisted CSV/JSON uploaded molecular datasets.
 */

import fs from "fs";
import path from "path";

export interface SavedDataset {
  id: string;
  name: string;
  filename: string;
  content: string;
  moleculeCount: number;
  timestamp: string;
}

const DB_DIR = path.join(process.cwd(), "data");
const UPLOADS_FILE = path.join(DB_DIR, "uploaded_datasets.json");

export function initUploadsDatabase() {
  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }

  if (!fs.existsSync(UPLOADS_FILE)) {
    fs.writeFileSync(UPLOADS_FILE, JSON.stringify([], null, 2), "utf-8");
  }
}

export function getSavedDatasets(): SavedDataset[] {
  initUploadsDatabase();
  try {
    const data = fs.readFileSync(UPLOADS_FILE, "utf-8");
    return JSON.parse(data);
  } catch (err) {
    console.error("Error reading uploads database file", err);
    return [];
  }
}

export function saveDatasets(datasets: SavedDataset[]) {
  initUploadsDatabase();
  try {
    fs.writeFileSync(UPLOADS_FILE, JSON.stringify(datasets, null, 2), "utf-8");
  } catch (err) {
    console.error("Error writing uploads database file", err);
  }
}

export function addDataset(name: string, filename: string, content: string, count: number): SavedDataset {
  const datasets = getSavedDatasets();
  
  const newDataset: SavedDataset = {
    id: `dataset_${Date.now()}_${Math.random().toString(36).substring(2, 6).toUpperCase()}`,
    name: name || filename.replace(/\.[^/.]+$/, ""),
    filename,
    content,
    moleculeCount: count,
    timestamp: new Date().toISOString()
  };

  datasets.unshift(newDataset); // newest first
  saveDatasets(datasets);
  return newDataset;
}

export function deleteDataset(id: string): boolean {
  const datasets = getSavedDatasets();
  const initialLength = datasets.length;
  const filtered = datasets.filter((d) => d.id !== id);
  if (filtered.length !== initialLength) {
    saveDatasets(filtered);
    return true;
  }
  return false;
}
