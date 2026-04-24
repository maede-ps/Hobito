import { readFile } from "fs/promises";
import path from "path";
import { Game } from "../../../types";
import GamesClient from "@/components/GamesClient";
async function getGames(): Promise<Game[]> {
  const filePath = path.join(process.cwd(), "public", "games.json");
  const file = await readFile(filePath, "utf-8");
  return JSON.parse(file);
}

export default async function GamesPage() {
  const games = await getGames();

  return <GamesClient games={games} />;
}
