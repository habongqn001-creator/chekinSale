import type {
  CompleteVisitInput,
  StartVisitInput,
  UpdateVisitStatusInput,
  VisitGeoPoint,
  VisitStatusChoice,
} from '../types/visit';
import { getStoredToken } from './auth/microsoftAuth';
import { dvCreate, dvGet, dvUpdate } from './dataverse/httpClient';

const VISIT_ENTITY_SET = 'crdfd_capnhatkhachhangs';
const VISIT_ENTITY_LOGICAL_NAME = 'crdfd_capnhatkhachhang';
const VISIT_STATUS_FIELD = 'crdfd_trangthaigapkhach';
const STATUS_CACHE_TTL_MS = 30 * 60 * 1000;

type DataverseLocalizedLabel = {
  Label?: string;
};

type DataverseChoiceLabel = {
  UserLocalizedLabel?: DataverseLocalizedLabel;
  LocalizedLabels?: DataverseLocalizedLabel[];
};

type DataverseChoiceOption = {
  Value?: number;
  Label?: DataverseChoiceLabel;
};

type DataverseChoiceMetadata = {
  OptionSet?: {
    Options?: DataverseChoiceOption[];
  };
  GlobalOptionSet?: {
    Options?: DataverseChoiceOption[];
  };
};

let statusChoicesCache: { fetchedAt: number; choices: VisitStatusChoice[] } | null = null;

function isDataverseVisitEnabled(): boolean {
  return Boolean(getStoredToken());
}

function normalizeVisitId(value: string): string {
  return String(value || '')
    .replace(/[{}]/g, '')
    .trim();
}

function formatCoordinates(coordinates: VisitGeoPoint): string {
  return `${coordinates.lat},${coordinates.lng}`;
}

function getChoiceLabel(option: DataverseChoiceOption): string {
  const userLabel = option.Label?.UserLocalizedLabel?.Label;
  if (typeof userLabel === 'string' && userLabel.trim()) {
    return userLabel.trim();
  }

  const firstLocalized = option.Label?.LocalizedLabels?.find(
    (item) => typeof item?.Label === 'string' && item.Label.trim(),
  );
  return firstLocalized?.Label?.trim() || '';
}

function toStatusChoices(metadata: DataverseChoiceMetadata): VisitStatusChoice[] {
  const options = metadata.OptionSet?.Options || metadata.GlobalOptionSet?.Options || [];
  return options
    .map((option) => {
      const value = typeof option.Value === 'number' ? option.Value : Number.NaN;
      const label = getChoiceLabel(option);
      return {
        value,
        label,
      };
    })
    .filter((option) => Number.isFinite(option.value) && Boolean(option.label))
    .sort((a, b) => a.value - b.value);
}

function buildStatusMetadataPath(): string {
  const params = new URLSearchParams({
    $select: 'LogicalName',
    $expand: 'OptionSet($select=Options)',
  });
  return `EntityDefinitions(LogicalName='${VISIT_ENTITY_LOGICAL_NAME}')/Attributes(LogicalName='${VISIT_STATUS_FIELD}')/Microsoft.Dynamics.CRM.PicklistAttributeMetadata?${params.toString()}`;
}

export async function fetchVisitStatusChoices(forceRefresh = false): Promise<VisitStatusChoice[]> {
  if (!isDataverseVisitEnabled()) {
    return [];
  }

  const now = Date.now();
  if (!forceRefresh && statusChoicesCache && now - statusChoicesCache.fetchedAt < STATUS_CACHE_TTL_MS) {
    return statusChoicesCache.choices;
  }

  const metadata = await dvGet<DataverseChoiceMetadata>(buildStatusMetadataPath());
  const choices = toStatusChoices(metadata);
  statusChoicesCache = {
    fetchedAt: now,
    choices,
  };
  return choices;
}

export async function startVisit(input: StartVisitInput): Promise<{ visitId?: string }> {
  if (!isDataverseVisitEnabled()) {
    return {};
  }

  const payload = {
    crdfd_photo: input.checkinPhoto,
    crdfd_checkin: formatCoordinates(input.checkinCoordinates),
  };

  const created = await dvCreate(VISIT_ENTITY_SET, payload);
  return { visitId: created.id };
}

export async function updateVisitStatus(input: UpdateVisitStatusInput): Promise<void> {
  if (!isDataverseVisitEnabled()) {
    return;
  }

  const visitId = normalizeVisitId(input.visitId);
  if (!visitId || !Number.isFinite(input.statusValue)) {
    return;
  }

  await dvUpdate(`${VISIT_ENTITY_SET}(${visitId})`, {
    [VISIT_STATUS_FIELD]: input.statusValue,
  });
}

export async function completeVisit(input: CompleteVisitInput): Promise<void> {
  if (!isDataverseVisitEnabled()) {
    return;
  }

  const visitId = normalizeVisitId(input.visitId);
  if (!visitId) {
    return;
  }

  await dvUpdate(`${VISIT_ENTITY_SET}(${visitId})`, {
    cr3b9_photo_checkout: input.checkoutPhoto,
    cr3b9_checkout: formatCoordinates(input.checkoutCoordinates),
  });
}
