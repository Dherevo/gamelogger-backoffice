import { http } from 'lib';

export type GameImageType = 'cover' | 'icon' | 'logo';

/** A poster, horizontal image or logo a user uploaded for a game */
export interface GameImageItem {
    id: number;
    type: GameImageType;
    url: string;
    created_at: string;
    game_id: number;
    game_name: string;
    user_id: number;
    user_name: string;
    user_email: string;
    used_by: number;   // users who picked it for their library
}

export interface GameImageListResponse {
    total: number;
    pageSize: number;
    offset: number;
    items: GameImageItem[];
}

export default class GameImage {

    static list(params: any = {}): Promise<GameImageListResponse> {
        return http.get('/admin/game-images').data(params).promise() as Promise<GameImageListResponse>;
    }

    static delete(id: number): Promise<void> {
        return http.delete(`/admin/game-images/${id}`).promise() as Promise<void>;
    }
}
