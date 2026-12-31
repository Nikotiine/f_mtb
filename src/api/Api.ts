/* eslint-disable */
/* tslint:disable */
// @ts-nocheck
/*
 * ---------------------------------------------------------------
 * ## THIS FILE WAS GENERATED VIA SWAGGER-TYPESCRIPT-API        ##
 * ##                                                           ##
 * ## AUTHOR: acacode                                           ##
 * ## SOURCE: https://github.com/acacode/swagger-typescript-api ##
 * ---------------------------------------------------------------
 */

export interface AmmunitionReferenceDto {
  id: number;
}

export interface CreateAmmunitionDto {
  name: string;
  description?: string | null;
  initialSpeed: number;
  caliber: AmmunitionReferenceDto;
  factory: AmmunitionReferenceDto;
  weight: number;
  ballisticCoefficient: number;
}

export interface CaliberDto {
  id: number;
  name: string;
  reference: string;
}

export interface FactoryDto {
  id: number;
  name: string;
}

export interface AmmunitionDto {
  name: string;
  description?: string | null;
  initialSpeed: number;
  caliber: CaliberDto;
  factory: FactoryDto;
  weight: number;
  ballisticCoefficient: number;
  id: number;
}

export interface UpdateAmmunitionDto {
  initialSpeed?: number;
  weight?: number;
  ballisticCoefficient?: number;
  description?: string | null;
}

export interface DeleteResultDto {
  deleted: boolean;
  id: number;
}

export interface AmmunitionFilter {
  /**
   * Nombre maximum de résultats à renvoyer
   * @example 10
   */
  limit?: number;
  /**
   * Décalage pour la pagination
   * @example 0
   */
  offset?: number;
  /** @example "Reference interne de l objet" */
  reference?: string;
  /** Id de la marque */
  factoryId?: number;
  /** Id du calibre */
  caliberId?: number;
  /** Le nom du moodel de munition */
  name?: string;
  /** identifiant de l utilisateur */
  userSubId?: string;
}

export interface PaginatedResponseDto {
  /** Résultats paginés */
  data: any[][];
  /**
   * Nombre total d’éléments disponibles
   * @example 42
   */
  total: number;
  /**
   * Nombre maximum de résultats renvoyés
   * @example 10
   */
  limit: number;
  /**
   * Décalage utilisé pour la pagination
   * @example 0
   */
  offset: number;
}

export interface AmmunitionStockDto {
  ammunition: AmmunitionDto;
  boxQuantity: number;
  boxPackaging: number;
  quantityOutOfBox: number;
  id: number;
  userSubId: string;
  version: number;
}

export interface AmmunitionStockCreateDto {
  ammunition: AmmunitionDto;
  boxQuantity: number;
  boxPackaging: number;
  quantityOutOfBox: number;
}

export interface StockByPracticeFilter {
  /**
   * Nombre maximum de résultats à renvoyer
   * @example 10
   */
  limit?: number;
  /**
   * Décalage pour la pagination
   * @example 0
   */
  offset?: number;
  /** @example "Reference interne de l objet" */
  reference?: string;
  /** Id de la seance */
  practiceId?: number;
}

export interface StockPracticeDto {
  id: number;
  /** @format date-time */
  shootingAt: string;
  numberOfShots: number;
  range: string;
  setup: string;
  userSetupId: number | null;
}

export interface WeaponDto {
  id: number;
  name: string;
  barrelLength: number;
  strips: string;
  caliber: CaliberDto;
  factory: FactoryDto;
}

export interface OpticDto {
  name: string;
  factory: FactoryDto;
  minZoom: number;
  maxZoom: number;
  bodyDiameter: number;
  lensDiameter: number;
  maxElevation: number;
  maxDrift: number;
  opticUnit: string;
  focalPlan: string;
  clickValue: string;
  id: number;
}

export interface ShootingPracticeTableDto {
  range: string;
  numberOfShots: number;
  /** Nombre de tirs chronographies */
  shotCount?: number;
  distance: number;
  /** Distance de zerotage en metres */
  zeroingDistance: number;
  ammunition: string;
  /** Marque de la munition */
  ammunitionFactory?: string;
  /** Nom de la munition */
  ammunitionName?: string;
  /** Poids de l ogive en grains */
  ammunitionWeight?: number;
  pressure: number;
  id: number;
  version: number;
  stockId?: number | null;
  temperature: number;
  humidity: number;
  windSpeed: number;
  windDirection: string;
  notes: string;
  /** @format date-time */
  shootingAt: string;
  elevationCorrection: number;
  driftCorrection: number;
  standardDeviation: number;
  spread: number;
  minAmmoSpeed: number;
  maxAmmoSpeed: number;
  averageSpeed: number;
}

export interface UserSetupDto {
  weapon: WeaponDto;
  optic?: OpticDto;
  /**
   * Distance de zerotage en metres
   * @min 1
   * @max 2147483647
   * @default 50
   */
  zeroingDistance: number;
  id: number;
  userSubId: string;
  /** Nombre de coups des séances du setup */
  recordedShots: number;
  /** Nombre total de coups pour le setup */
  totalShots: number;
  shootingHPractice?: ShootingPracticeTableDto[];
}

export interface UserSetupCreateDto {
  weapon: WeaponDto;
  optic?: OpticDto;
  /**
   * Distance de zerotage en metres
   * @min 1
   * @max 2147483647
   * @default 50
   */
  zeroingDistance?: number;
}

export interface UpdateShotCountDto {
  /**
   * Nouveau nombre total de coups
   * @min 1
   */
  totalShots: number;
}

export interface ShotCountDto {
  recordedShots: number;
  totalShots: number;
}

export interface UpdateZeroingDistanceDto {
  /**
   * Distance de zerotage en metres
   * @min 1
   * @max 2147483647
   */
  zeroingDistance: number;
}

export interface WeaponReferenceDto {
  id: number;
}

export interface WeaponCreateDto {
  /** Nom du model de l arme */
  name: string;
  /** Longeur du canon en pouce */
  barrelLength: number;
  /** Pas de rayure du canon */
  strips: string;
  caliber: WeaponReferenceDto;
  factory: WeaponReferenceDto;
}

export interface WeaponUpdateDto {
  /** Longueur du canon en pouces */
  barrelLength?: number;
  /** Pas de rayure du canon */
  strips?: string;
}

export interface OpticReferenceDto {
  /** Identifiant du fabricant */
  id: number;
}

export interface CreateOpticDto {
  /** Nom du modele d optique */
  name: string;
  /** Fabricant */
  factory: OpticReferenceDto;
  /**
   * Zoom mini
   * @default 0
   */
  minZoom?: number;
  /**
   * Zoom maxi
   * @default 0
   */
  maxZoom?: number;
  /**
   * Diametre du corps
   * @default 0
   */
  bodyDiameter?: number;
  /**
   * Diametre de la lentille
   * @default 0
   */
  lensDiameter?: number;
  /**
   * Elevation max
   * @default 0
   */
  maxElevation?: number;
  /**
   * Derive max
   * @default 0
   */
  maxDrift?: number;
  /**
   * Unite des tourelles
   * @default "MOA"
   */
  opticUnit?: CreateOpticDtoOpticUnitEnum;
  /**
   * Plan focal
   * @default "SFP"
   */
  focalPlan?: CreateOpticDtoFocalPlanEnum;
  /**
   * Valeur d un clic
   * @default "1/4"
   */
  clickValue?: string;
}

export interface UpdateOpticDto {
  /**
   * Zoom mini
   * @default 0
   */
  minZoom?: number;
  /**
   * Zoom maxi
   * @default 0
   */
  maxZoom?: number;
  /**
   * Diametre du corps
   * @default 0
   */
  bodyDiameter?: number;
  /**
   * Diametre de la lentille
   * @default 0
   */
  lensDiameter?: number;
  /**
   * Elevation max
   * @default 0
   */
  maxElevation?: number;
  /**
   * Derive max
   * @default 0
   */
  maxDrift?: number;
  /**
   * Unite des tourelles
   * @default "MOA"
   */
  opticUnit?: UpdateOpticDtoOpticUnitEnum;
  /**
   * Plan focal
   * @default "SFP"
   */
  focalPlan?: UpdateOpticDtoFocalPlanEnum;
  /**
   * Valeur d un clic
   * @default "1/4"
   */
  clickValue?: string;
  /** Nom du modele d optique */
  name?: string;
  /** Fabricant */
  factory?: OpticReferenceDto;
}

export interface ShootingShotDto {
  /** Numero du tir */
  number: number;
  /** Vitesse en m/s */
  speed: number;
  /** Ecart a la vitesse moyenne en m/s */
  deviation: number;
  /** Heure du tir */
  time: string;
  /** Ame nettoyee */
  cleanBore: string;
  /** Ame froide */
  coldBore: string;
  /** Notes de tir */
  note: string;
}

export interface ShootingPracticeCreateDto {
  /** @format date-time */
  shootingAt: string;
  distance: number;
  /**
   * Distance de zerotage en metres
   * @min 1
   * @max 2147483647
   */
  zeroingDistance: number;
  range: string;
  temperature: number;
  humidity: number;
  windSpeed: number;
  windDirection: string;
  pressure: number;
  notes: string;
  numberOfShots: number;
  ammunition: AmmunitionDto;
  userSetupId: number;
  /** Stock utilise pour la seance */
  stockId?: number | null;
  /** Boites ouvertes pour la seance */
  stockBoxes?: number;
  /** Munitions utilisees hors boite */
  stockLoose?: number;
  elevationCorrection: number;
  driftCorrection: number;
  standardDeviation: number;
  spread: number;
  minAmmoSpeed: number;
  maxAmmoSpeed: number;
  /** Vitesse moyenne en m/s */
  averageSpeed?: number;
  /** Tirs importes du chronographe */
  shots?: ShootingShotDto[];
}

export interface UserSetupLightDto {
  weaponName: string;
  weaponFactoryName: string;
  opticName?: string;
  opticFactoryName?: string;
}

export interface ShootingPracticeDto {
  /** @format date-time */
  shootingAt: string;
  distance: number;
  /**
   * Distance de zerotage en metres
   * @min 1
   * @max 2147483647
   */
  zeroingDistance: number;
  range: string;
  temperature: number;
  humidity: number;
  windSpeed: number;
  windDirection: string;
  pressure: number;
  notes: string;
  numberOfShots: number;
  ammunition: AmmunitionDto;
  userSetupId: number;
  /** Stock utilise pour la seance */
  stockId?: number | null;
  /** Boites ouvertes pour la seance */
  stockBoxes?: number;
  /** Munitions utilisees hors boite */
  stockLoose?: number;
  elevationCorrection: number;
  driftCorrection: number;
  standardDeviation: number;
  spread: number;
  minAmmoSpeed: number;
  maxAmmoSpeed: number;
  /** Vitesse moyenne en m/s */
  averageSpeed?: number;
  /** Tirs importes du chronographe */
  shots?: ShootingShotDto[];
  id: number;
  setup: UserSetupLightDto;
}

export interface ShootingShotsImportDto {
  /** Version de la seance */
  version: number;
  /** Vitesse moyenne en m/s */
  averageSpeed: number;
  /** Ecart type */
  standardDeviation: number;
  spread: number;
  /** Vitesse mini */
  minAmmoSpeed: number;
  /** Vitesse maxi */
  maxAmmoSpeed: number;
  shots: ShootingShotDto[];
}

export interface DashboardRankDto {
  id: number;
  name: string;
  count: number;
}

export interface DashboardSessionDto {
  id: number;
  setupId: number;
  name: string;
  range: string;
  /** @format date-time */
  shootingAt: string;
  value: number;
}

export interface DashboardCaliberDto {
  id: number;
  name: string;
  quantity: number;
}

export interface DashboardMonthDto {
  month: string;
  sessions: number;
  calibers: DashboardCaliberDto[];
}

export interface DashboardStockPackagingDto {
  boxQuantity: number;
  boxPackaging: number;
  quantityOutOfBox: number;
}

export interface DashboardStockDetailDto {
  name: string;
  quantity: number;
  packagings: DashboardStockPackagingDto[];
}

export interface DashboardStockDto {
  id: number;
  name: string;
  quantity: number;
  details: DashboardStockDetailDto[];
}

export interface DashboardDto {
  ammunition: DashboardRankDto[];
  setups: DashboardRankDto[];
  ranges: DashboardRankDto[];
  standardDeviations: DashboardSessionDto[];
  spreads: DashboardSessionDto[];
  months: DashboardMonthDto[];
  stock: DashboardStockDto[];
}

/**
 * Unite des tourelles
 * @default "MOA"
 */
export enum CreateOpticDtoOpticUnitEnum {
  MOA = "MOA",
  MRAD = "MRAD",
}

/**
 * Plan focal
 * @default "SFP"
 */
export enum CreateOpticDtoFocalPlanEnum {
  SFP = "SFP",
  FFP = "FFP",
}

/**
 * Unite des tourelles
 * @default "MOA"
 */
export enum UpdateOpticDtoOpticUnitEnum {
  MOA = "MOA",
  MRAD = "MRAD",
}

/**
 * Plan focal
 * @default "SFP"
 */
export enum UpdateOpticDtoFocalPlanEnum {
  SFP = "SFP",
  FFP = "FFP",
}

export enum DashboardControllerGetDashboardParamsPeriodEnum {
  Value3 = "3",
  Value6 = "6",
  Value12 = "12",
  All = "all",
}

import type {
  AxiosInstance,
  AxiosRequestConfig,
  AxiosResponse,
  HeadersDefaults,
  ResponseType,
} from "axios";
import axios from "axios";

export type QueryParamsType = Record<string | number, any>;

export interface FullRequestParams
  extends Omit<AxiosRequestConfig, "data" | "params" | "url" | "responseType"> {
  /** set parameter to `true` for call `securityWorker` for this request */
  secure?: boolean;
  /** request path */
  path: string;
  /** content type of request body */
  type?: ContentType;
  /** query params */
  query?: QueryParamsType;
  /** format of response (i.e. response.json() -> format: "json") */
  format?: ResponseType;
  /** request body */
  body?: unknown;
}

export type RequestParams = Omit<
  FullRequestParams,
  "body" | "method" | "query" | "path"
>;

export interface ApiConfig<SecurityDataType = unknown>
  extends Omit<AxiosRequestConfig, "data" | "cancelToken"> {
  securityWorker?: (
    securityData: SecurityDataType | null,
  ) => Promise<AxiosRequestConfig | void> | AxiosRequestConfig | void;
  secure?: boolean;
  format?: ResponseType;
}

export enum ContentType {
  Json = "application/json",
  JsonApi = "application/vnd.api+json",
  FormData = "multipart/form-data",
  UrlEncoded = "application/x-www-form-urlencoded",
  Text = "text/plain",
}

export class HttpClient<SecurityDataType = unknown> {
  public instance: AxiosInstance;
  private securityData: SecurityDataType | null = null;
  private securityWorker?: ApiConfig<SecurityDataType>["securityWorker"];
  private secure?: boolean;
  private format?: ResponseType;

  constructor({
    securityWorker,
    secure,
    format,
    ...axiosConfig
  }: ApiConfig<SecurityDataType> = {}) {
    this.instance = axios.create({
      ...axiosConfig,
      baseURL: axiosConfig.baseURL || "",
    });
    this.secure = secure;
    this.format = format;
    this.securityWorker = securityWorker;
  }

  public setSecurityData = (data: SecurityDataType | null) => {
    this.securityData = data;
  };

  protected mergeRequestParams(
    params1: AxiosRequestConfig,
    params2?: AxiosRequestConfig,
  ): AxiosRequestConfig {
    const method = params1.method || (params2 && params2.method);

    return {
      ...this.instance.defaults,
      ...params1,
      ...(params2 || {}),
      headers: {
        ...((method &&
          this.instance.defaults.headers[
            method.toLowerCase() as keyof HeadersDefaults
          ]) ||
          {}),
        ...(params1.headers || {}),
        ...((params2 && params2.headers) || {}),
      },
    };
  }

  protected stringifyFormItem(formItem: unknown) {
    if (typeof formItem === "object" && formItem !== null) {
      return JSON.stringify(formItem);
    } else {
      return `${formItem}`;
    }
  }

  protected createFormData(input: Record<string, unknown>): FormData {
    if (input instanceof FormData) {
      return input;
    }
    return Object.keys(input || {}).reduce((formData, key) => {
      const property = input[key];
      const propertyContent: any[] =
        property instanceof Array ? property : [property];

      for (const formItem of propertyContent) {
        const isFileType = formItem instanceof Blob || formItem instanceof File;
        formData.append(
          key,
          isFileType ? formItem : this.stringifyFormItem(formItem),
        );
      }

      return formData;
    }, new FormData());
  }

  public request = async <T = any, _E = any>({
    secure,
    path,
    type,
    query,
    format,
    body,
    ...params
  }: FullRequestParams): Promise<AxiosResponse<T>> => {
    const secureParams =
      ((typeof secure === "boolean" ? secure : this.secure) &&
        this.securityWorker &&
        (await this.securityWorker(this.securityData))) ||
      {};
    const requestParams = this.mergeRequestParams(params, secureParams);
    const responseFormat = format || this.format || undefined;

    if (
      type === ContentType.FormData &&
      body &&
      body !== null &&
      typeof body === "object"
    ) {
      body = this.createFormData(body as Record<string, unknown>);
    }

    if (
      type === ContentType.Text &&
      body &&
      body !== null &&
      typeof body !== "string"
    ) {
      body = JSON.stringify(body);
    }

    return this.instance.request({
      ...requestParams,
      headers: {
        ...(requestParams.headers || {}),
        ...(type ? { "Content-Type": type } : {}),
      },
      params: query,
      responseType: responseFormat,
      data: body,
      url: path,
    });
  };
}

/**
 * @title Ma table ballistique
 * @version 0.4.1
 * @contact
 *
 * Ma table ballistique API
 */
export class ApiService<
  SecurityDataType extends unknown,
> extends HttpClient<SecurityDataType> {
  api = {
    /**
     * No description
     *
     * @tags app
     * @name AppControllerGetVersion
     * @request GET:/api/version
     */
    appControllerGetVersion: (params: RequestParams = {}) =>
      this.request<string, any>({
        path: `/api/version`,
        method: "GET",
        format: "json",
        ...params,
      }),

    /**
     * @description Creation d une nouvelle munition
     *
     * @tags Ammunition
     * @name AmmunitionControllerCreate
     * @summary Creation
     * @request POST:/api/ammunition
     * @secure
     */
    ammunitionControllerCreate: (
      data: CreateAmmunitionDto,
      params: RequestParams = {},
    ) =>
      this.request<AmmunitionDto, any>({
        path: `/api/ammunition`,
        method: "POST",
        body: data,
        secure: true,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Ammunition
     * @name AmmunitionControllerUpdate
     * @summary Modifier une munition
     * @request PATCH:/api/ammunition/{id}
     * @secure
     */
    ammunitionControllerUpdate: (
      id: number,
      data: UpdateAmmunitionDto,
      params: RequestParams = {},
    ) =>
      this.request<AmmunitionDto, any>({
        path: `/api/ammunition/${id}`,
        method: "PATCH",
        body: data,
        secure: true,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Ammunition
     * @name AmmunitionControllerDelete
     * @summary Supprimer une munition non utilisee
     * @request DELETE:/api/ammunition/{id}
     * @secure
     */
    ammunitionControllerDelete: (id: number, params: RequestParams = {}) =>
      this.request<DeleteResultDto, any>({
        path: `/api/ammunition/${id}`,
        method: "DELETE",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * @description Retourne la liste de tous les calibres disponible
     *
     * @tags Ammunition
     * @name AmmunitionControllerFindAll
     * @summary Liste complète
     * @request GET:/api/ammunition/all
     */
    ammunitionControllerFindAll: (
      query?: {
        /** Filtre de recherche pour reponse paginé */
        filters?: AmmunitionFilter;
      },
      params: RequestParams = {},
    ) =>
      this.request<
        PaginatedResponseDto & {
          data?: AmmunitionDto[];
        },
        any
      >({
        path: `/api/ammunition/all`,
        method: "GET",
        query: query,
        format: "json",
        ...params,
      }),

    /**
     * @description Retourne la liste de tous les calibres disponible
     *
     * @tags Factory
     * @name FactoryControllerFindAll
     * @summary Liste complète
     * @request GET:/api/factory/all
     */
    factoryControllerFindAll: (params: RequestParams = {}) =>
      this.request<FactoryDto[], any>({
        path: `/api/factory/all`,
        method: "GET",
        format: "json",
        ...params,
      }),

    /**
     * @description Retourne la liste de tous les calibres disponible
     *
     * @tags Caliber
     * @name CaliberControllerFindAll
     * @summary Liste complète
     * @request GET:/api/caliber/all
     */
    caliberControllerFindAll: (params: RequestParams = {}) =>
      this.request<CaliberDto[], any>({
        path: `/api/caliber/all`,
        method: "GET",
        format: "json",
        ...params,
      }),

    /**
     * @description Retourne la liste de tous les stocks de munition disponible pour l'utilisateur
     *
     * @tags ammunition-stock
     * @name AmmunitionStockControllerFindAll
     * @summary Liste complète
     * @request GET:/api/ammunition-stock/all
     */
    ammunitionStockControllerFindAll: (params: RequestParams = {}) =>
      this.request<AmmunitionStockDto[], any>({
        path: `/api/ammunition-stock/all`,
        method: "GET",
        format: "json",
        ...params,
      }),

    /**
     * @description Retourne la liste de tous les calibres disponible
     *
     * @tags ammunition-stock
     * @name AmmunitionStockControllerCreate
     * @summary Creation
     * @request POST:/api/ammunition-stock
     */
    ammunitionStockControllerCreate: (
      data: AmmunitionStockCreateDto,
      params: RequestParams = {},
    ) =>
      this.request<AmmunitionStockDto, any>({
        path: `/api/ammunition-stock`,
        method: "POST",
        body: data,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags ammunition-stock
     * @name AmmunitionStockControllerPractices
     * @summary Seances ayant utilise le stock
     * @request GET:/api/ammunition-stock/practices
     */
    ammunitionStockControllerPractices: (
      query?: {
        /** Filtre de recherche pour reponse paginé */
        filters?: StockByPracticeFilter;
      },
      params: RequestParams = {},
    ) =>
      this.request<
        PaginatedResponseDto & {
          data?: StockPracticeDto[];
        },
        any
      >({
        path: `/api/ammunition-stock/practices`,
        method: "GET",
        query: query,
        format: "json",
        ...params,
      }),

    /**
     * @description Edition d une munition
     *
     * @tags ammunition-stock
     * @name AmmunitionStockControllerEdit
     * @summary Edition
     * @request PUT:/api/ammunition-stock/{id}
     */
    ammunitionStockControllerEdit: (
      id: number,
      data: AmmunitionStockDto,
      params: RequestParams = {},
    ) =>
      this.request<AmmunitionStockDto, any>({
        path: `/api/ammunition-stock/${id}`,
        method: "PUT",
        body: data,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * @description Suppression d'une ligne de stock de l'utilisateur
     *
     * @tags ammunition-stock
     * @name AmmunitionStockControllerDelete
     * @summary Suppression définitive
     * @request DELETE:/api/ammunition-stock/{id}
     */
    ammunitionStockControllerDelete: (id: number, params: RequestParams = {}) =>
      this.request<DeleteResultDto, any>({
        path: `/api/ammunition-stock/${id}`,
        method: "DELETE",
        format: "json",
        ...params,
      }),

    /**
     * @description Retourne la liste de tous les stocks de munition disponible pour l'utilisateur
     *
     * @tags user-setup
     * @name UserSetupControllerFindAll
     * @summary Liste complète
     * @request GET:/api/user-setup/all
     */
    userSetupControllerFindAll: (params: RequestParams = {}) =>
      this.request<UserSetupDto[], any>({
        path: `/api/user-setup/all`,
        method: "GET",
        format: "json",
        ...params,
      }),

    /**
     * @description Creation d une nouvelle configuration utilisateur
     *
     * @tags user-setup
     * @name UserSetupControllerCreate
     * @summary Creation
     * @request POST:/api/user-setup
     */
    userSetupControllerCreate: (
      data: UserSetupCreateDto,
      params: RequestParams = {},
    ) =>
      this.request<UserSetupDto, any>({
        path: `/api/user-setup`,
        method: "POST",
        body: data,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags user-setup
     * @name UserSetupControllerUpdateShotCount
     * @summary Modifier le compteur de coups du setup
     * @request PATCH:/api/user-setup/{id}/shot-count
     */
    userSetupControllerUpdateShotCount: (
      id: number,
      data: UpdateShotCountDto,
      params: RequestParams = {},
    ) =>
      this.request<ShotCountDto, any>({
        path: `/api/user-setup/${id}/shot-count`,
        method: "PATCH",
        body: data,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags user-setup
     * @name UserSetupControllerUpdateZeroingDistance
     * @summary Modifier la distance de zerotage du setup
     * @request PATCH:/api/user-setup/{id}/zeroing-distance
     */
    userSetupControllerUpdateZeroingDistance: (
      id: number,
      data: UpdateZeroingDistanceDto,
      params: RequestParams = {},
    ) =>
      this.request<UpdateZeroingDistanceDto, any>({
        path: `/api/user-setup/${id}/zeroing-distance`,
        method: "PATCH",
        body: data,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * @description Retourne le detail de l optique
     *
     * @tags user-setup
     * @name UserSetupControllerFindById
     * @summary Filtré par id
     * @request GET:/api/user-setup/by/id/{id}
     */
    userSetupControllerFindById: (id: number, params: RequestParams = {}) =>
      this.request<UserSetupDto, any>({
        path: `/api/user-setup/by/id/${id}`,
        method: "GET",
        format: "json",
        ...params,
      }),

    /**
     * @description Retourne la liste des modeles d armes
     *
     * @tags weapon
     * @name WeaponControllerFindAll
     * @summary Liste complète
     * @request GET:/api/weapon/all
     */
    weaponControllerFindAll: (params: RequestParams = {}) =>
      this.request<WeaponDto[], any>({
        path: `/api/weapon/all`,
        method: "GET",
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags weapon
     * @name WeaponControllerCreate
     * @summary Creer un modele d arme
     * @request POST:/api/weapon
     * @secure
     */
    weaponControllerCreate: (
      data: WeaponCreateDto,
      params: RequestParams = {},
    ) =>
      this.request<WeaponDto, any>({
        path: `/api/weapon`,
        method: "POST",
        body: data,
        secure: true,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags weapon
     * @name WeaponControllerUpdate
     * @summary Modifier les caracteristiques d une arme
     * @request PATCH:/api/weapon/{id}
     * @secure
     */
    weaponControllerUpdate: (
      id: number,
      data: WeaponUpdateDto,
      params: RequestParams = {},
    ) =>
      this.request<WeaponDto, any>({
        path: `/api/weapon/${id}`,
        method: "PATCH",
        body: data,
        secure: true,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags weapon
     * @name WeaponControllerDelete
     * @summary Supprimer un modele d arme non utilise
     * @request DELETE:/api/weapon/{id}
     * @secure
     */
    weaponControllerDelete: (id: number, params: RequestParams = {}) =>
      this.request<DeleteResultDto, any>({
        path: `/api/weapon/${id}`,
        method: "DELETE",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * @description Retourne la liste de tous les calibres disponible
     *
     * @tags optic
     * @name OpticControllerFindAll
     * @summary Liste complète
     * @request GET:/api/optic/all
     */
    opticControllerFindAll: (params: RequestParams = {}) =>
      this.request<OpticDto[], any>({
        path: `/api/optic/all`,
        method: "GET",
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags optic
     * @name OpticControllerCreate
     * @summary Creer une optique
     * @request POST:/api/optic
     * @secure
     */
    opticControllerCreate: (data: CreateOpticDto, params: RequestParams = {}) =>
      this.request<OpticDto, any>({
        path: `/api/optic`,
        method: "POST",
        body: data,
        secure: true,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags optic
     * @name OpticControllerUpdate
     * @summary Modifier une optique
     * @request PATCH:/api/optic/{id}
     * @secure
     */
    opticControllerUpdate: (
      id: number,
      data: UpdateOpticDto,
      params: RequestParams = {},
    ) =>
      this.request<OpticDto, any>({
        path: `/api/optic/${id}`,
        method: "PATCH",
        body: data,
        secure: true,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags optic
     * @name OpticControllerDelete
     * @summary Supprimer une optique non utilisee
     * @request DELETE:/api/optic/{id}
     * @secure
     */
    opticControllerDelete: (id: number, params: RequestParams = {}) =>
      this.request<DeleteResultDto, any>({
        path: `/api/optic/${id}`,
        method: "DELETE",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * @description Retourne la seance de tir creer
     *
     * @tags shooting-practice
     * @name ShootingPracticeControllerCreate
     * @summary Creation
     * @request POST:/api/shooting-practice
     */
    shootingPracticeControllerCreate: (
      data: ShootingPracticeCreateDto,
      params: RequestParams = {},
    ) =>
      this.request<ShootingPracticeDto, any>({
        path: `/api/shooting-practice`,
        method: "POST",
        body: data,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * @description Retourne le detail de l optique
     *
     * @tags shooting-practice
     * @name ShootingPracticeControllerFindById
     * @summary Filtré par id
     * @request GET:/api/shooting-practice/by/id/{id}
     */
    shootingPracticeControllerFindById: (
      id: number,
      params: RequestParams = {},
    ) =>
      this.request<ShootingPracticeDto, any>({
        path: `/api/shooting-practice/by/id/${id}`,
        method: "GET",
        format: "json",
        ...params,
      }),

    /**
     * @description Edition d une munition
     *
     * @tags shooting-practice
     * @name ShootingPracticeControllerEdit
     * @summary Edition
     * @request PUT:/api/shooting-practice/{id}
     */
    shootingPracticeControllerEdit: (
      id: number,
      data: ShootingPracticeTableDto,
      params: RequestParams = {},
    ) =>
      this.request<ShootingPracticeTableDto, any>({
        path: `/api/shooting-practice/${id}`,
        method: "PUT",
        body: data,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * @description Suppression d une seance
     *
     * @tags shooting-practice
     * @name ShootingPracticeControllerDelete
     * @summary Suppresion logique
     * @request DELETE:/api/shooting-practice/{id}
     */
    shootingPracticeControllerDelete: (
      id: number,
      query?: {
        restore?: boolean;
      },
      params: RequestParams = {},
    ) =>
      this.request<DeleteResultDto, any>({
        path: `/api/shooting-practice/${id}`,
        method: "DELETE",
        query: query,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags shooting-practice
     * @name ShootingPracticeControllerFindShots
     * @summary Liste les tirs chronographies de la seance
     * @request GET:/api/shooting-practice/{id}/shots
     */
    shootingPracticeControllerFindShots: (
      id: number,
      params: RequestParams = {},
    ) =>
      this.request<ShootingShotDto[], any>({
        path: `/api/shooting-practice/${id}/shots`,
        method: "GET",
        format: "json",
        ...params,
      }),

    /**
     * @description Remplace les tirs chronographies d une seance
     *
     * @tags shooting-practice
     * @name ShootingPracticeControllerReplaceShots
     * @summary Edition
     * @request PUT:/api/shooting-practice/{id}/shots
     */
    shootingPracticeControllerReplaceShots: (
      id: number,
      data: ShootingShotsImportDto,
      params: RequestParams = {},
    ) =>
      this.request<ShootingPracticeTableDto, any>({
        path: `/api/shooting-practice/${id}/shots`,
        method: "PUT",
        body: data,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags dashboard
     * @name DashboardControllerGetDashboard
     * @summary Statistiques personnelles du tableau de bord
     * @request GET:/api/dashboard
     */
    dashboardControllerGetDashboard: (
      query: {
        period: DashboardControllerGetDashboardParamsPeriodEnum;
        /** Fuseau horaire IANA du navigateur */
        timezone: string;
      },
      params: RequestParams = {},
    ) =>
      this.request<DashboardDto, any>({
        path: `/api/dashboard`,
        method: "GET",
        query: query,
        format: "json",
        ...params,
      }),
  };
}
