import type { DataTag, DefinedInitialDataOptions, DefinedUseQueryResult, QueryClient, QueryKey, UndefinedInitialDataOptions, UseMutationOptions, UseMutationResult, UseQueryOptions, UseQueryResult } from '@tanstack/react-query';
import type { ApiError, HealthStatus, PlannerTask, PlannerTaskInput, PlannerTaskUpdateInput, Profile, ProfileInput, StudyMaterial, StudyMaterialInput, StudySession, StudySessionInput, Subject, SubjectInput, SubjectUpdateInput, TutorConversation, TutorConversationInput, TutorConversationUpdateInput, TutorConversationWithMessages, TutorMessageInput, UploadUrlInput, UploadUrlResponse } from './api.schemas';
import { customFetch } from '../custom-fetch';
import type { ErrorType, BodyType } from '../custom-fetch';
type AwaitedInput<T> = PromiseLike<T> | T;
type Awaited<O> = O extends AwaitedInput<infer T> ? T : never;
type SecondParameter<T extends (...args: never) => unknown> = Parameters<T>[1];
export declare const getHealthCheckUrl: () => string;
/**
 * Returns server health status
 * @summary Health check
 */
export declare const healthCheck: (options?: Parameters<typeof customFetch>[1]) => Promise<HealthStatus>;
export declare const getHealthCheckQueryKey: () => readonly ["/api/healthz"];
export declare const getHealthCheckQueryOptions: <TData = Awaited<ReturnType<typeof healthCheck>>, TError = ErrorType<unknown>>(options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof healthCheck>>, TError, TData>>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof healthCheck>>, TError, TData> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export type HealthCheckQueryResult = NonNullable<Awaited<ReturnType<typeof healthCheck>>>;
export type HealthCheckQueryError = ErrorType<unknown>;
export declare function useHealthCheck<TData = Awaited<ReturnType<typeof healthCheck>>, TError = ErrorType<unknown>>(options: {
    query: Partial<UseQueryOptions<Awaited<ReturnType<typeof healthCheck>>, TError, TData>> & Pick<DefinedInitialDataOptions<Awaited<ReturnType<typeof healthCheck>>, TError, Awaited<ReturnType<typeof healthCheck>>>, 'initialData'>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient): DefinedUseQueryResult<TData, TError> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export declare function useHealthCheck<TData = Awaited<ReturnType<typeof healthCheck>>, TError = ErrorType<unknown>>(options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof healthCheck>>, TError, TData>> & Pick<UndefinedInitialDataOptions<Awaited<ReturnType<typeof healthCheck>>, TError, Awaited<ReturnType<typeof healthCheck>>>, 'initialData'>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient): UseQueryResult<TData, TError> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export declare function useHealthCheck<TData = Awaited<ReturnType<typeof healthCheck>>, TError = ErrorType<unknown>>(options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof healthCheck>>, TError, TData>>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient): UseQueryResult<TData, TError> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export declare const getGetProfileUrl: () => string;
/**
 * @summary Get the signed-in student's profile
 */
export declare const getProfile: (options?: Parameters<typeof customFetch>[1]) => Promise<Profile>;
export declare const getGetProfileQueryKey: () => readonly ["/api/profile"];
export declare const getGetProfileQueryOptions: <TData = Awaited<ReturnType<typeof getProfile>>, TError = ErrorType<ApiError>>(options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof getProfile>>, TError, TData>>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof getProfile>>, TError, TData> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export type GetProfileQueryResult = NonNullable<Awaited<ReturnType<typeof getProfile>>>;
export type GetProfileQueryError = ErrorType<ApiError>;
export declare function useGetProfile<TData = Awaited<ReturnType<typeof getProfile>>, TError = ErrorType<ApiError>>(options: {
    query: Partial<UseQueryOptions<Awaited<ReturnType<typeof getProfile>>, TError, TData>> & Pick<DefinedInitialDataOptions<Awaited<ReturnType<typeof getProfile>>, TError, Awaited<ReturnType<typeof getProfile>>>, 'initialData'>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient): DefinedUseQueryResult<TData, TError> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export declare function useGetProfile<TData = Awaited<ReturnType<typeof getProfile>>, TError = ErrorType<ApiError>>(options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof getProfile>>, TError, TData>> & Pick<UndefinedInitialDataOptions<Awaited<ReturnType<typeof getProfile>>, TError, Awaited<ReturnType<typeof getProfile>>>, 'initialData'>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient): UseQueryResult<TData, TError> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export declare function useGetProfile<TData = Awaited<ReturnType<typeof getProfile>>, TError = ErrorType<ApiError>>(options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof getProfile>>, TError, TData>>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient): UseQueryResult<TData, TError> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export declare const getUpdateProfileUrl: () => string;
/**
 * @summary Update the signed-in student's profile
 */
export declare const updateProfile: (profileInput: ProfileInput, options?: Parameters<typeof customFetch>[1]) => Promise<Profile>;
export declare const getUpdateProfileMutationKey: () => readonly ["updateProfile"];
export declare const getUpdateProfileMutationOptions: <TError = ErrorType<ApiError>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof updateProfile>>, TError, UpdateProfileMutationVariables, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof updateProfile>>, TError, UpdateProfileMutationVariables, TContext>;
export type UpdateProfileMutationResult = NonNullable<Awaited<ReturnType<typeof updateProfile>>>;
export type UpdateProfileMutationBody = BodyType<ProfileInput>;
export type UpdateProfileMutationError = ErrorType<ApiError>;
export type UpdateProfileMutationVariables = {
    data: BodyType<ProfileInput>;
};
/**
* @summary Update the signed-in student's profile
*/
export declare const useUpdateProfile: <TError = ErrorType<ApiError>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof updateProfile>>, TError, UpdateProfileMutationVariables, TContext>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient) => UseMutationResult<Awaited<ReturnType<typeof updateProfile>>, TError, UpdateProfileMutationVariables, TContext>;
export declare const getGetSubjectsUrl: () => string;
/**
 * @summary List the signed-in student's subjects
 */
export declare const getSubjects: (options?: Parameters<typeof customFetch>[1]) => Promise<Subject[]>;
export declare const getGetSubjectsQueryKey: () => readonly ["/api/subjects"];
export declare const getGetSubjectsQueryOptions: <TData = Awaited<ReturnType<typeof getSubjects>>, TError = ErrorType<ApiError>>(options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof getSubjects>>, TError, TData>>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof getSubjects>>, TError, TData> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export type GetSubjectsQueryResult = NonNullable<Awaited<ReturnType<typeof getSubjects>>>;
export type GetSubjectsQueryError = ErrorType<ApiError>;
export declare function useGetSubjects<TData = Awaited<ReturnType<typeof getSubjects>>, TError = ErrorType<ApiError>>(options: {
    query: Partial<UseQueryOptions<Awaited<ReturnType<typeof getSubjects>>, TError, TData>> & Pick<DefinedInitialDataOptions<Awaited<ReturnType<typeof getSubjects>>, TError, Awaited<ReturnType<typeof getSubjects>>>, 'initialData'>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient): DefinedUseQueryResult<TData, TError> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export declare function useGetSubjects<TData = Awaited<ReturnType<typeof getSubjects>>, TError = ErrorType<ApiError>>(options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof getSubjects>>, TError, TData>> & Pick<UndefinedInitialDataOptions<Awaited<ReturnType<typeof getSubjects>>, TError, Awaited<ReturnType<typeof getSubjects>>>, 'initialData'>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient): UseQueryResult<TData, TError> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export declare function useGetSubjects<TData = Awaited<ReturnType<typeof getSubjects>>, TError = ErrorType<ApiError>>(options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof getSubjects>>, TError, TData>>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient): UseQueryResult<TData, TError> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export declare const getCreateSubjectUrl: () => string;
/**
 * @summary Create a subject for the signed-in student
 */
export declare const createSubject: (subjectInput: SubjectInput, options?: Parameters<typeof customFetch>[1]) => Promise<Subject>;
export declare const getCreateSubjectMutationKey: () => readonly ["createSubject"];
export declare const getCreateSubjectMutationOptions: <TError = ErrorType<ApiError>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof createSubject>>, TError, CreateSubjectMutationVariables, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof createSubject>>, TError, CreateSubjectMutationVariables, TContext>;
export type CreateSubjectMutationResult = NonNullable<Awaited<ReturnType<typeof createSubject>>>;
export type CreateSubjectMutationBody = BodyType<SubjectInput>;
export type CreateSubjectMutationError = ErrorType<ApiError>;
export type CreateSubjectMutationVariables = {
    data: BodyType<SubjectInput>;
};
/**
* @summary Create a subject for the signed-in student
*/
export declare const useCreateSubject: <TError = ErrorType<ApiError>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof createSubject>>, TError, CreateSubjectMutationVariables, TContext>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient) => UseMutationResult<Awaited<ReturnType<typeof createSubject>>, TError, CreateSubjectMutationVariables, TContext>;
export declare const getGetSubjectUrl: (subjectId: string) => string;
/**
 * @summary Get one of the signed-in student's subjects
 */
export declare const getSubject: (subjectId: string, options?: Parameters<typeof customFetch>[1]) => Promise<Subject>;
export declare const getGetSubjectQueryKey: (subjectId: string) => readonly [`/api/subjects/${string}`];
export declare const getGetSubjectQueryOptions: <TData = Awaited<ReturnType<typeof getSubject>>, TError = ErrorType<ApiError>>(subjectId: string, options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof getSubject>>, TError, TData>>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof getSubject>>, TError, TData> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export type GetSubjectQueryResult = NonNullable<Awaited<ReturnType<typeof getSubject>>>;
export type GetSubjectQueryError = ErrorType<ApiError>;
export declare function useGetSubject<TData = Awaited<ReturnType<typeof getSubject>>, TError = ErrorType<ApiError>>(subjectId: string, options: {
    query: Partial<UseQueryOptions<Awaited<ReturnType<typeof getSubject>>, TError, TData>> & Pick<DefinedInitialDataOptions<Awaited<ReturnType<typeof getSubject>>, TError, Awaited<ReturnType<typeof getSubject>>>, 'initialData'>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient): DefinedUseQueryResult<TData, TError> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export declare function useGetSubject<TData = Awaited<ReturnType<typeof getSubject>>, TError = ErrorType<ApiError>>(subjectId: string, options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof getSubject>>, TError, TData>> & Pick<UndefinedInitialDataOptions<Awaited<ReturnType<typeof getSubject>>, TError, Awaited<ReturnType<typeof getSubject>>>, 'initialData'>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient): UseQueryResult<TData, TError> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export declare function useGetSubject<TData = Awaited<ReturnType<typeof getSubject>>, TError = ErrorType<ApiError>>(subjectId: string, options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof getSubject>>, TError, TData>>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient): UseQueryResult<TData, TError> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export declare const getUpdateSubjectUrl: (subjectId: string) => string;
/**
 * @summary Update one of the signed-in student's subjects
 */
export declare const updateSubject: (subjectId: string, subjectUpdateInput: SubjectUpdateInput, options?: Parameters<typeof customFetch>[1]) => Promise<Subject>;
export declare const getUpdateSubjectMutationKey: () => readonly ["updateSubject"];
export declare const getUpdateSubjectMutationOptions: <TError = ErrorType<ApiError>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof updateSubject>>, TError, UpdateSubjectMutationVariables, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof updateSubject>>, TError, UpdateSubjectMutationVariables, TContext>;
export type UpdateSubjectMutationResult = NonNullable<Awaited<ReturnType<typeof updateSubject>>>;
export type UpdateSubjectMutationBody = BodyType<SubjectUpdateInput>;
export type UpdateSubjectMutationError = ErrorType<ApiError>;
export type UpdateSubjectMutationVariables = {
    subjectId: string;
    data: BodyType<SubjectUpdateInput>;
};
/**
* @summary Update one of the signed-in student's subjects
*/
export declare const useUpdateSubject: <TError = ErrorType<ApiError>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof updateSubject>>, TError, UpdateSubjectMutationVariables, TContext>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient) => UseMutationResult<Awaited<ReturnType<typeof updateSubject>>, TError, UpdateSubjectMutationVariables, TContext>;
export declare const getDeleteSubjectUrl: (subjectId: string) => string;
/**
 * @summary Delete one of the signed-in student's subjects
 */
export declare const deleteSubject: (subjectId: string, options?: Parameters<typeof customFetch>[1]) => Promise<void>;
export declare const getDeleteSubjectMutationKey: () => readonly ["deleteSubject"];
export declare const getDeleteSubjectMutationOptions: <TError = ErrorType<ApiError>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof deleteSubject>>, TError, DeleteSubjectMutationVariables, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof deleteSubject>>, TError, DeleteSubjectMutationVariables, TContext>;
export type DeleteSubjectMutationResult = NonNullable<Awaited<ReturnType<typeof deleteSubject>>>;
export type DeleteSubjectMutationError = ErrorType<ApiError>;
export type DeleteSubjectMutationVariables = {
    subjectId: string;
};
/**
* @summary Delete one of the signed-in student's subjects
*/
export declare const useDeleteSubject: <TError = ErrorType<ApiError>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof deleteSubject>>, TError, DeleteSubjectMutationVariables, TContext>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient) => UseMutationResult<Awaited<ReturnType<typeof deleteSubject>>, TError, DeleteSubjectMutationVariables, TContext>;
export declare const getGetSubjectMaterialsUrl: (subjectId: string) => string;
/**
 * @summary List materials for one of the signed-in student's subjects
 */
export declare const getSubjectMaterials: (subjectId: string, options?: Parameters<typeof customFetch>[1]) => Promise<StudyMaterial[]>;
export declare const getGetSubjectMaterialsQueryKey: (subjectId: string) => readonly [`/api/subjects/${string}/materials`];
export declare const getGetSubjectMaterialsQueryOptions: <TData = Awaited<ReturnType<typeof getSubjectMaterials>>, TError = ErrorType<ApiError>>(subjectId: string, options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof getSubjectMaterials>>, TError, TData>>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof getSubjectMaterials>>, TError, TData> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export type GetSubjectMaterialsQueryResult = NonNullable<Awaited<ReturnType<typeof getSubjectMaterials>>>;
export type GetSubjectMaterialsQueryError = ErrorType<ApiError>;
export declare function useGetSubjectMaterials<TData = Awaited<ReturnType<typeof getSubjectMaterials>>, TError = ErrorType<ApiError>>(subjectId: string, options: {
    query: Partial<UseQueryOptions<Awaited<ReturnType<typeof getSubjectMaterials>>, TError, TData>> & Pick<DefinedInitialDataOptions<Awaited<ReturnType<typeof getSubjectMaterials>>, TError, Awaited<ReturnType<typeof getSubjectMaterials>>>, 'initialData'>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient): DefinedUseQueryResult<TData, TError> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export declare function useGetSubjectMaterials<TData = Awaited<ReturnType<typeof getSubjectMaterials>>, TError = ErrorType<ApiError>>(subjectId: string, options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof getSubjectMaterials>>, TError, TData>> & Pick<UndefinedInitialDataOptions<Awaited<ReturnType<typeof getSubjectMaterials>>, TError, Awaited<ReturnType<typeof getSubjectMaterials>>>, 'initialData'>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient): UseQueryResult<TData, TError> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export declare function useGetSubjectMaterials<TData = Awaited<ReturnType<typeof getSubjectMaterials>>, TError = ErrorType<ApiError>>(subjectId: string, options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof getSubjectMaterials>>, TError, TData>>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient): UseQueryResult<TData, TError> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export declare const getCreateSubjectMaterialUrl: (subjectId: string) => string;
/**
 * @summary Save uploaded material metadata to a subject
 */
export declare const createSubjectMaterial: (subjectId: string, studyMaterialInput: StudyMaterialInput, options?: Parameters<typeof customFetch>[1]) => Promise<StudyMaterial>;
export declare const getCreateSubjectMaterialMutationKey: () => readonly ["createSubjectMaterial"];
export declare const getCreateSubjectMaterialMutationOptions: <TError = ErrorType<ApiError>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof createSubjectMaterial>>, TError, CreateSubjectMaterialMutationVariables, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof createSubjectMaterial>>, TError, CreateSubjectMaterialMutationVariables, TContext>;
export type CreateSubjectMaterialMutationResult = NonNullable<Awaited<ReturnType<typeof createSubjectMaterial>>>;
export type CreateSubjectMaterialMutationBody = BodyType<StudyMaterialInput>;
export type CreateSubjectMaterialMutationError = ErrorType<ApiError>;
export type CreateSubjectMaterialMutationVariables = {
    subjectId: string;
    data: BodyType<StudyMaterialInput>;
};
/**
* @summary Save uploaded material metadata to a subject
*/
export declare const useCreateSubjectMaterial: <TError = ErrorType<ApiError>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof createSubjectMaterial>>, TError, CreateSubjectMaterialMutationVariables, TContext>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient) => UseMutationResult<Awaited<ReturnType<typeof createSubjectMaterial>>, TError, CreateSubjectMaterialMutationVariables, TContext>;
export declare const getDeleteSubjectMaterialUrl: (subjectId: string, materialId: string) => string;
/**
 * @summary Delete one uploaded material
 */
export declare const deleteSubjectMaterial: (subjectId: string, materialId: string, options?: Parameters<typeof customFetch>[1]) => Promise<void>;
export declare const getDeleteSubjectMaterialMutationKey: () => readonly ["deleteSubjectMaterial"];
export declare const getDeleteSubjectMaterialMutationOptions: <TError = ErrorType<ApiError>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof deleteSubjectMaterial>>, TError, DeleteSubjectMaterialMutationVariables, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof deleteSubjectMaterial>>, TError, DeleteSubjectMaterialMutationVariables, TContext>;
export type DeleteSubjectMaterialMutationResult = NonNullable<Awaited<ReturnType<typeof deleteSubjectMaterial>>>;
export type DeleteSubjectMaterialMutationError = ErrorType<ApiError>;
export type DeleteSubjectMaterialMutationVariables = {
    subjectId: string;
    materialId: string;
};
/**
* @summary Delete one uploaded material
*/
export declare const useDeleteSubjectMaterial: <TError = ErrorType<ApiError>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof deleteSubjectMaterial>>, TError, DeleteSubjectMaterialMutationVariables, TContext>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient) => UseMutationResult<Awaited<ReturnType<typeof deleteSubjectMaterial>>, TError, DeleteSubjectMaterialMutationVariables, TContext>;
export declare const getGetPlannerTasksUrl: () => string;
/**
 * @summary List the signed-in student's planned study sessions
 */
export declare const getPlannerTasks: (options?: Parameters<typeof customFetch>[1]) => Promise<PlannerTask[]>;
export declare const getGetPlannerTasksQueryKey: () => readonly ["/api/planner/tasks"];
export declare const getGetPlannerTasksQueryOptions: <TData = Awaited<ReturnType<typeof getPlannerTasks>>, TError = ErrorType<ApiError>>(options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof getPlannerTasks>>, TError, TData>>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof getPlannerTasks>>, TError, TData> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export type GetPlannerTasksQueryResult = NonNullable<Awaited<ReturnType<typeof getPlannerTasks>>>;
export type GetPlannerTasksQueryError = ErrorType<ApiError>;
export declare function useGetPlannerTasks<TData = Awaited<ReturnType<typeof getPlannerTasks>>, TError = ErrorType<ApiError>>(options: {
    query: Partial<UseQueryOptions<Awaited<ReturnType<typeof getPlannerTasks>>, TError, TData>> & Pick<DefinedInitialDataOptions<Awaited<ReturnType<typeof getPlannerTasks>>, TError, Awaited<ReturnType<typeof getPlannerTasks>>>, 'initialData'>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient): DefinedUseQueryResult<TData, TError> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export declare function useGetPlannerTasks<TData = Awaited<ReturnType<typeof getPlannerTasks>>, TError = ErrorType<ApiError>>(options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof getPlannerTasks>>, TError, TData>> & Pick<UndefinedInitialDataOptions<Awaited<ReturnType<typeof getPlannerTasks>>, TError, Awaited<ReturnType<typeof getPlannerTasks>>>, 'initialData'>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient): UseQueryResult<TData, TError> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export declare function useGetPlannerTasks<TData = Awaited<ReturnType<typeof getPlannerTasks>>, TError = ErrorType<ApiError>>(options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof getPlannerTasks>>, TError, TData>>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient): UseQueryResult<TData, TError> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export declare const getCreatePlannerTaskUrl: () => string;
/**
 * @summary Create a planned study session
 */
export declare const createPlannerTask: (plannerTaskInput: PlannerTaskInput, options?: Parameters<typeof customFetch>[1]) => Promise<PlannerTask>;
export declare const getCreatePlannerTaskMutationKey: () => readonly ["createPlannerTask"];
export declare const getCreatePlannerTaskMutationOptions: <TError = ErrorType<ApiError>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof createPlannerTask>>, TError, CreatePlannerTaskMutationVariables, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof createPlannerTask>>, TError, CreatePlannerTaskMutationVariables, TContext>;
export type CreatePlannerTaskMutationResult = NonNullable<Awaited<ReturnType<typeof createPlannerTask>>>;
export type CreatePlannerTaskMutationBody = BodyType<PlannerTaskInput>;
export type CreatePlannerTaskMutationError = ErrorType<ApiError>;
export type CreatePlannerTaskMutationVariables = {
    data: BodyType<PlannerTaskInput>;
};
/**
* @summary Create a planned study session
*/
export declare const useCreatePlannerTask: <TError = ErrorType<ApiError>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof createPlannerTask>>, TError, CreatePlannerTaskMutationVariables, TContext>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient) => UseMutationResult<Awaited<ReturnType<typeof createPlannerTask>>, TError, CreatePlannerTaskMutationVariables, TContext>;
export declare const getUpdatePlannerTaskUrl: (taskId: string) => string;
/**
 * @summary Update a planned study session
 */
export declare const updatePlannerTask: (taskId: string, plannerTaskUpdateInput: PlannerTaskUpdateInput, options?: Parameters<typeof customFetch>[1]) => Promise<PlannerTask>;
export declare const getUpdatePlannerTaskMutationKey: () => readonly ["updatePlannerTask"];
export declare const getUpdatePlannerTaskMutationOptions: <TError = ErrorType<ApiError>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof updatePlannerTask>>, TError, UpdatePlannerTaskMutationVariables, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof updatePlannerTask>>, TError, UpdatePlannerTaskMutationVariables, TContext>;
export type UpdatePlannerTaskMutationResult = NonNullable<Awaited<ReturnType<typeof updatePlannerTask>>>;
export type UpdatePlannerTaskMutationBody = BodyType<PlannerTaskUpdateInput>;
export type UpdatePlannerTaskMutationError = ErrorType<ApiError>;
export type UpdatePlannerTaskMutationVariables = {
    taskId: string;
    data: BodyType<PlannerTaskUpdateInput>;
};
/**
* @summary Update a planned study session
*/
export declare const useUpdatePlannerTask: <TError = ErrorType<ApiError>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof updatePlannerTask>>, TError, UpdatePlannerTaskMutationVariables, TContext>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient) => UseMutationResult<Awaited<ReturnType<typeof updatePlannerTask>>, TError, UpdatePlannerTaskMutationVariables, TContext>;
export declare const getDeletePlannerTaskUrl: (taskId: string) => string;
/**
 * @summary Delete a planned study session
 */
export declare const deletePlannerTask: (taskId: string, options?: Parameters<typeof customFetch>[1]) => Promise<void>;
export declare const getDeletePlannerTaskMutationKey: () => readonly ["deletePlannerTask"];
export declare const getDeletePlannerTaskMutationOptions: <TError = ErrorType<ApiError>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof deletePlannerTask>>, TError, DeletePlannerTaskMutationVariables, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof deletePlannerTask>>, TError, DeletePlannerTaskMutationVariables, TContext>;
export type DeletePlannerTaskMutationResult = NonNullable<Awaited<ReturnType<typeof deletePlannerTask>>>;
export type DeletePlannerTaskMutationError = ErrorType<ApiError>;
export type DeletePlannerTaskMutationVariables = {
    taskId: string;
};
/**
* @summary Delete a planned study session
*/
export declare const useDeletePlannerTask: <TError = ErrorType<ApiError>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof deletePlannerTask>>, TError, DeletePlannerTaskMutationVariables, TContext>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient) => UseMutationResult<Awaited<ReturnType<typeof deletePlannerTask>>, TError, DeletePlannerTaskMutationVariables, TContext>;
export declare const getGetStudySessionsUrl: () => string;
/**
 * @summary List the signed-in student's study session history
 */
export declare const getStudySessions: (options?: Parameters<typeof customFetch>[1]) => Promise<StudySession[]>;
export declare const getGetStudySessionsQueryKey: () => readonly ["/api/study-sessions"];
export declare const getGetStudySessionsQueryOptions: <TData = Awaited<ReturnType<typeof getStudySessions>>, TError = ErrorType<ApiError>>(options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof getStudySessions>>, TError, TData>>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof getStudySessions>>, TError, TData> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export type GetStudySessionsQueryResult = NonNullable<Awaited<ReturnType<typeof getStudySessions>>>;
export type GetStudySessionsQueryError = ErrorType<ApiError>;
export declare function useGetStudySessions<TData = Awaited<ReturnType<typeof getStudySessions>>, TError = ErrorType<ApiError>>(options: {
    query: Partial<UseQueryOptions<Awaited<ReturnType<typeof getStudySessions>>, TError, TData>> & Pick<DefinedInitialDataOptions<Awaited<ReturnType<typeof getStudySessions>>, TError, Awaited<ReturnType<typeof getStudySessions>>>, 'initialData'>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient): DefinedUseQueryResult<TData, TError> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export declare function useGetStudySessions<TData = Awaited<ReturnType<typeof getStudySessions>>, TError = ErrorType<ApiError>>(options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof getStudySessions>>, TError, TData>> & Pick<UndefinedInitialDataOptions<Awaited<ReturnType<typeof getStudySessions>>, TError, Awaited<ReturnType<typeof getStudySessions>>>, 'initialData'>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient): UseQueryResult<TData, TError> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export declare function useGetStudySessions<TData = Awaited<ReturnType<typeof getStudySessions>>, TError = ErrorType<ApiError>>(options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof getStudySessions>>, TError, TData>>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient): UseQueryResult<TData, TError> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export declare const getCreateStudySessionUrl: () => string;
/**
 * @summary Save a completed study session
 */
export declare const createStudySession: (studySessionInput: StudySessionInput, options?: Parameters<typeof customFetch>[1]) => Promise<StudySession>;
export declare const getCreateStudySessionMutationKey: () => readonly ["createStudySession"];
export declare const getCreateStudySessionMutationOptions: <TError = ErrorType<ApiError>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof createStudySession>>, TError, CreateStudySessionMutationVariables, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof createStudySession>>, TError, CreateStudySessionMutationVariables, TContext>;
export type CreateStudySessionMutationResult = NonNullable<Awaited<ReturnType<typeof createStudySession>>>;
export type CreateStudySessionMutationBody = BodyType<StudySessionInput>;
export type CreateStudySessionMutationError = ErrorType<ApiError>;
export type CreateStudySessionMutationVariables = {
    data: BodyType<StudySessionInput>;
};
/**
* @summary Save a completed study session
*/
export declare const useCreateStudySession: <TError = ErrorType<ApiError>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof createStudySession>>, TError, CreateStudySessionMutationVariables, TContext>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient) => UseMutationResult<Awaited<ReturnType<typeof createStudySession>>, TError, CreateStudySessionMutationVariables, TContext>;
export declare const getListTutorConversationsUrl: () => string;
/**
 * @summary List the signed-in student's Serria conversations
 */
export declare const listTutorConversations: (options?: Parameters<typeof customFetch>[1]) => Promise<TutorConversation[]>;
export declare const getListTutorConversationsQueryKey: () => readonly ["/api/tutor/conversations"];
export declare const getListTutorConversationsQueryOptions: <TData = Awaited<ReturnType<typeof listTutorConversations>>, TError = ErrorType<void>>(options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof listTutorConversations>>, TError, TData>>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof listTutorConversations>>, TError, TData> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export type ListTutorConversationsQueryResult = NonNullable<Awaited<ReturnType<typeof listTutorConversations>>>;
export type ListTutorConversationsQueryError = ErrorType<void>;
export declare function useListTutorConversations<TData = Awaited<ReturnType<typeof listTutorConversations>>, TError = ErrorType<void>>(options: {
    query: Partial<UseQueryOptions<Awaited<ReturnType<typeof listTutorConversations>>, TError, TData>> & Pick<DefinedInitialDataOptions<Awaited<ReturnType<typeof listTutorConversations>>, TError, Awaited<ReturnType<typeof listTutorConversations>>>, 'initialData'>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient): DefinedUseQueryResult<TData, TError> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export declare function useListTutorConversations<TData = Awaited<ReturnType<typeof listTutorConversations>>, TError = ErrorType<void>>(options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof listTutorConversations>>, TError, TData>> & Pick<UndefinedInitialDataOptions<Awaited<ReturnType<typeof listTutorConversations>>, TError, Awaited<ReturnType<typeof listTutorConversations>>>, 'initialData'>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient): UseQueryResult<TData, TError> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export declare function useListTutorConversations<TData = Awaited<ReturnType<typeof listTutorConversations>>, TError = ErrorType<void>>(options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof listTutorConversations>>, TError, TData>>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient): UseQueryResult<TData, TError> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export declare const getCreateTutorConversationUrl: () => string;
/**
 * @summary Start a Serria conversation
 */
export declare const createTutorConversation: (tutorConversationInput: TutorConversationInput, options?: Parameters<typeof customFetch>[1]) => Promise<TutorConversation>;
export declare const getCreateTutorConversationMutationKey: () => readonly ["createTutorConversation"];
export declare const getCreateTutorConversationMutationOptions: <TError = ErrorType<void>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof createTutorConversation>>, TError, CreateTutorConversationMutationVariables, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof createTutorConversation>>, TError, CreateTutorConversationMutationVariables, TContext>;
export type CreateTutorConversationMutationResult = NonNullable<Awaited<ReturnType<typeof createTutorConversation>>>;
export type CreateTutorConversationMutationBody = BodyType<TutorConversationInput>;
export type CreateTutorConversationMutationError = ErrorType<void>;
export type CreateTutorConversationMutationVariables = {
    data: BodyType<TutorConversationInput>;
};
/**
* @summary Start a Serria conversation
*/
export declare const useCreateTutorConversation: <TError = ErrorType<void>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof createTutorConversation>>, TError, CreateTutorConversationMutationVariables, TContext>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient) => UseMutationResult<Awaited<ReturnType<typeof createTutorConversation>>, TError, CreateTutorConversationMutationVariables, TContext>;
export declare const getGetTutorConversationUrl: (conversationId: string) => string;
/**
 * @summary Get a Serria conversation and its messages
 */
export declare const getTutorConversation: (conversationId: string, options?: Parameters<typeof customFetch>[1]) => Promise<TutorConversationWithMessages>;
export declare const getGetTutorConversationQueryKey: (conversationId: string) => readonly [`/api/tutor/conversations/${string}`];
export declare const getGetTutorConversationQueryOptions: <TData = Awaited<ReturnType<typeof getTutorConversation>>, TError = ErrorType<void>>(conversationId: string, options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof getTutorConversation>>, TError, TData>>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof getTutorConversation>>, TError, TData> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export type GetTutorConversationQueryResult = NonNullable<Awaited<ReturnType<typeof getTutorConversation>>>;
export type GetTutorConversationQueryError = ErrorType<void>;
export declare function useGetTutorConversation<TData = Awaited<ReturnType<typeof getTutorConversation>>, TError = ErrorType<void>>(conversationId: string, options: {
    query: Partial<UseQueryOptions<Awaited<ReturnType<typeof getTutorConversation>>, TError, TData>> & Pick<DefinedInitialDataOptions<Awaited<ReturnType<typeof getTutorConversation>>, TError, Awaited<ReturnType<typeof getTutorConversation>>>, 'initialData'>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient): DefinedUseQueryResult<TData, TError> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export declare function useGetTutorConversation<TData = Awaited<ReturnType<typeof getTutorConversation>>, TError = ErrorType<void>>(conversationId: string, options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof getTutorConversation>>, TError, TData>> & Pick<UndefinedInitialDataOptions<Awaited<ReturnType<typeof getTutorConversation>>, TError, Awaited<ReturnType<typeof getTutorConversation>>>, 'initialData'>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient): UseQueryResult<TData, TError> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export declare function useGetTutorConversation<TData = Awaited<ReturnType<typeof getTutorConversation>>, TError = ErrorType<void>>(conversationId: string, options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof getTutorConversation>>, TError, TData>>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient): UseQueryResult<TData, TError> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export declare const getUpdateTutorConversationUrl: (conversationId: string) => string;
/**
 * @summary Rename a Serria conversation
 */
export declare const updateTutorConversation: (conversationId: string, tutorConversationUpdateInput: TutorConversationUpdateInput, options?: Parameters<typeof customFetch>[1]) => Promise<TutorConversation>;
export declare const getUpdateTutorConversationMutationKey: () => readonly ["updateTutorConversation"];
export declare const getUpdateTutorConversationMutationOptions: <TError = ErrorType<void>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof updateTutorConversation>>, TError, UpdateTutorConversationMutationVariables, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof updateTutorConversation>>, TError, UpdateTutorConversationMutationVariables, TContext>;
export type UpdateTutorConversationMutationResult = NonNullable<Awaited<ReturnType<typeof updateTutorConversation>>>;
export type UpdateTutorConversationMutationBody = BodyType<TutorConversationUpdateInput>;
export type UpdateTutorConversationMutationError = ErrorType<void>;
export type UpdateTutorConversationMutationVariables = {
    conversationId: string;
    data: BodyType<TutorConversationUpdateInput>;
};
/**
* @summary Rename a Serria conversation
*/
export declare const useUpdateTutorConversation: <TError = ErrorType<void>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof updateTutorConversation>>, TError, UpdateTutorConversationMutationVariables, TContext>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient) => UseMutationResult<Awaited<ReturnType<typeof updateTutorConversation>>, TError, UpdateTutorConversationMutationVariables, TContext>;
export declare const getDeleteTutorConversationUrl: (conversationId: string) => string;
/**
 * @summary Delete a Serria conversation and its messages
 */
export declare const deleteTutorConversation: (conversationId: string, options?: Parameters<typeof customFetch>[1]) => Promise<void>;
export declare const getDeleteTutorConversationMutationKey: () => readonly ["deleteTutorConversation"];
export declare const getDeleteTutorConversationMutationOptions: <TError = ErrorType<void>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof deleteTutorConversation>>, TError, DeleteTutorConversationMutationVariables, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof deleteTutorConversation>>, TError, DeleteTutorConversationMutationVariables, TContext>;
export type DeleteTutorConversationMutationResult = NonNullable<Awaited<ReturnType<typeof deleteTutorConversation>>>;
export type DeleteTutorConversationMutationError = ErrorType<void>;
export type DeleteTutorConversationMutationVariables = {
    conversationId: string;
};
/**
* @summary Delete a Serria conversation and its messages
*/
export declare const useDeleteTutorConversation: <TError = ErrorType<void>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof deleteTutorConversation>>, TError, DeleteTutorConversationMutationVariables, TContext>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient) => UseMutationResult<Awaited<ReturnType<typeof deleteTutorConversation>>, TError, DeleteTutorConversationMutationVariables, TContext>;
export declare const getSendTutorMessageUrl: (conversationId: string) => string;
/**
 * @summary Ask Serria a question using relevant private study materials
 */
export declare const sendTutorMessage: (conversationId: string, tutorMessageInput: TutorMessageInput, options?: Parameters<typeof customFetch>[1]) => Promise<TutorConversationWithMessages>;
export declare const getSendTutorMessageMutationKey: () => readonly ["sendTutorMessage"];
export declare const getSendTutorMessageMutationOptions: <TError = ErrorType<void>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof sendTutorMessage>>, TError, SendTutorMessageMutationVariables, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof sendTutorMessage>>, TError, SendTutorMessageMutationVariables, TContext>;
export type SendTutorMessageMutationResult = NonNullable<Awaited<ReturnType<typeof sendTutorMessage>>>;
export type SendTutorMessageMutationBody = BodyType<TutorMessageInput>;
export type SendTutorMessageMutationError = ErrorType<void>;
export type SendTutorMessageMutationVariables = {
    conversationId: string;
    data: BodyType<TutorMessageInput>;
};
/**
* @summary Ask Serria a question using relevant private study materials
*/
export declare const useSendTutorMessage: <TError = ErrorType<void>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof sendTutorMessage>>, TError, SendTutorMessageMutationVariables, TContext>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient) => UseMutationResult<Awaited<ReturnType<typeof sendTutorMessage>>, TError, SendTutorMessageMutationVariables, TContext>;
export declare const getRequestUploadUrlUrl: () => string;
/**
 * @summary Request a private upload URL
 */
export declare const requestUploadUrl: (uploadUrlInput: UploadUrlInput, options?: Parameters<typeof customFetch>[1]) => Promise<UploadUrlResponse>;
export declare const getRequestUploadUrlMutationKey: () => readonly ["requestUploadUrl"];
export declare const getRequestUploadUrlMutationOptions: <TError = ErrorType<ApiError>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof requestUploadUrl>>, TError, RequestUploadUrlMutationVariables, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof requestUploadUrl>>, TError, RequestUploadUrlMutationVariables, TContext>;
export type RequestUploadUrlMutationResult = NonNullable<Awaited<ReturnType<typeof requestUploadUrl>>>;
export type RequestUploadUrlMutationBody = BodyType<UploadUrlInput>;
export type RequestUploadUrlMutationError = ErrorType<ApiError>;
export type RequestUploadUrlMutationVariables = {
    data: BodyType<UploadUrlInput>;
};
/**
* @summary Request a private upload URL
*/
export declare const useRequestUploadUrl: <TError = ErrorType<ApiError>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof requestUploadUrl>>, TError, RequestUploadUrlMutationVariables, TContext>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient) => UseMutationResult<Awaited<ReturnType<typeof requestUploadUrl>>, TError, RequestUploadUrlMutationVariables, TContext>;
export declare const getGetStorageObjectUrl: (objectPath: string) => string;
/**
 * @summary Stream a private object belonging to the signed-in student
 */
export declare const getStorageObject: (objectPath: string, options?: Parameters<typeof customFetch>[1]) => Promise<Blob>;
export declare const getGetStorageObjectQueryKey: (objectPath: string) => readonly [`/api/storage/objects/${string}`];
export declare const getGetStorageObjectQueryOptions: <TData = Awaited<ReturnType<typeof getStorageObject>>, TError = ErrorType<ApiError>>(objectPath: string, options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof getStorageObject>>, TError, TData>>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof getStorageObject>>, TError, TData> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export type GetStorageObjectQueryResult = NonNullable<Awaited<ReturnType<typeof getStorageObject>>>;
export type GetStorageObjectQueryError = ErrorType<ApiError>;
export declare function useGetStorageObject<TData = Awaited<ReturnType<typeof getStorageObject>>, TError = ErrorType<ApiError>>(objectPath: string, options: {
    query: Partial<UseQueryOptions<Awaited<ReturnType<typeof getStorageObject>>, TError, TData>> & Pick<DefinedInitialDataOptions<Awaited<ReturnType<typeof getStorageObject>>, TError, Awaited<ReturnType<typeof getStorageObject>>>, 'initialData'>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient): DefinedUseQueryResult<TData, TError> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export declare function useGetStorageObject<TData = Awaited<ReturnType<typeof getStorageObject>>, TError = ErrorType<ApiError>>(objectPath: string, options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof getStorageObject>>, TError, TData>> & Pick<UndefinedInitialDataOptions<Awaited<ReturnType<typeof getStorageObject>>, TError, Awaited<ReturnType<typeof getStorageObject>>>, 'initialData'>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient): UseQueryResult<TData, TError> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export declare function useGetStorageObject<TData = Awaited<ReturnType<typeof getStorageObject>>, TError = ErrorType<ApiError>>(objectPath: string, options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof getStorageObject>>, TError, TData>>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient): UseQueryResult<TData, TError> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export {};
//# sourceMappingURL=api.d.ts.map