import { isAxiosError } from "axios";
import apiClient from "../../../network/ApiClient.ts";
import { RevisionEndpoint } from "../../../network/Endpoints.ts";
import {
    RevisionItemSchema,
    RevisionItemImportPreviewSchema,
    type RevisionItemType,
    type PaginatedRevisionItemType,
    type CreateRevisionItemType,
    type ReviewRequest,
    PaginatedRevisionItemSchema,
    type PreviewRevisionItemType,
    PreviewRevisionItemSchema,
} from "../models/RevisionItem.ts";
import z from 'zod';

export interface PageRequestType {
    page: number;
    size: number;
    tagIds?: string[];
}

export function getDuplicateRevisionItemId(error: unknown): string | undefined {
    if (!isAxiosError<unknown>(error) || error.response?.status !== 409) return;
    return RevisionItemSchema.pick({ id: true }).safeParse(error.response.data).data?.id;
}

export default class RevisionService {

    async dueRevisionItems(): Promise<RevisionItemType[]> {
        const response = await apiClient.get(RevisionEndpoint.dueItems);
        return z.array(RevisionItemSchema).parse(response.data);
    }

    async previewRevisionItems(): Promise<PreviewRevisionItemType[]> {
        const response = await apiClient.get(RevisionEndpoint.previewItems);
        return z.array(PreviewRevisionItemSchema).parse(response.data);
    }

    async revisionItems(pageRequest: PageRequestType): Promise<PaginatedRevisionItemType> {
        const params = new URLSearchParams({
            page: String(pageRequest.page),
            size: String(pageRequest.size),
        });
        pageRequest.tagIds?.forEach((id) => params.append("tag_ids", id));

        const response = await apiClient.get(RevisionEndpoint.items, { params });
        return PaginatedRevisionItemSchema.parse(response.data);
    }

    async create(item: CreateRevisionItemType) {
        const response = await apiClient.post<CreateRevisionItemType>(RevisionEndpoint.items, item);
        console.log(response.status);
    }

    async previewImport(platformUrl: string) {
        const params = new URLSearchParams({ platform_url: platformUrl });
        const response = await apiClient.get(RevisionEndpoint.fromUrl, { params, timeout: 12000 });
        return RevisionItemImportPreviewSchema.parse(response.data);
    }

    async update(item: RevisionItemType) {
        const response = await apiClient.patch(RevisionEndpoint.items, item);
        console.log(response.status);
    }

    async submitReview(request: ReviewRequest) {
        const response = await apiClient.post(RevisionEndpoint.review(request.itemID), { rating: request.rating });
        console.log(response.status);
    }

    async getRevisionItem(itemId: string): Promise<RevisionItemType> {
        const response = await apiClient.get(RevisionEndpoint.item(itemId));
        return RevisionItemSchema.parse(response.data);
    }

    async delete(itemId: string) {
        const response = await apiClient.delete(RevisionEndpoint.item(itemId));
        console.log(response.status);
    }
}
