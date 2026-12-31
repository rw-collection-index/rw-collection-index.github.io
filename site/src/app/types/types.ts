export type PearlType = "pearl" | "broadcast" | "echo" | "item";

export interface DialogueLine {
    speaker?: string;
    namespace?: string;
    text: string;
}

export interface MapInfo {
    region: string;
    room: string;
    mapSlugcat: string;
    impl?: string;
}

export interface Dialogue {
    transcriber: string;
    metadata: {
        internalId?: string;
        name: string;
        color: string;
        secondaryColor?: string;
        tags?: string[];
        type?: string;
        subType?: string;
        transcriberName?: string;
        info?: string;
        mapInfo?: string;
        map?: MapInfo[];
        sourceDialogue?: string[];
        saveUnlock?: string;
    }
    lines: DialogueLine[];
}

export interface Hint {
    name: string;
    lines: string[];
}

export interface PearlData {
    id: string;
    metadata: {
        internalId?: string;
        color: string;
        secondaryColor?: string;
        type: PearlType;
        name: string;
        tags?: string[];
        subType?: string;
        info?: string;
        mapInfo?: string;
        map?: MapInfo[];
        sourceDialogue?: string[];
        saveUnlock?: string[];
        mod?: string;
    };
    transcribers: Dialogue[];
    hints: Hint[];
    /** Repo-relative path of the .txt this entry was generated from, stamped by the data phase (used for per-page sitemap lastmod). */
    sourceFile?: string;
}