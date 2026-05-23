import type { Artifact, HierarchyNode, PRD } from '../store/types'

const defaultModulesEnabled: HierarchyNode['modules'] = {
  intake: {
    enabled: true,
    services: { stt: true, tts: true, personas: true },
  },
  scribe: {
    enabled: true,
    services: { stt: true, mdm: true, summarization: true },
  },
  billing: {
    enabled: true,
    services: { coding: true, mdm: true },
  },
}

const inheritModules: HierarchyNode['modules'] = {
  intake: { enabled: 'inherit', services: {} },
  scribe: { enabled: 'inherit', services: {} },
  billing: { enabled: 'inherit', services: {} },
}

export const pb002Prd: PRD = {
  problem:
    'Billing summaries generated at the end of encounters are omitting CPT codes, causing downstream claim rejections and manual rework by billing staff.',
  currentBehavior:
    'The billing module generates a summary from scribe notes but does not consistently map procedure descriptions to CPT codes before export.',
  expectedBehavior:
    'Every billing summary must include validated CPT codes for documented procedures, with missing codes flagged before submission.',
  acceptanceCriteria: [
    'CPT codes appear on all billing summaries for documented procedures',
    'Missing CPT mappings surface as warnings in the workspace',
    'Existing resolved encounters retain their original summaries',
    'Change is auditable in the artifact timeline',
  ],
  generatedAt: '2025-05-20T14:30:00Z',
}

export const pb008PartialPrd: PRD = {
  problem:
    'Primary Care East requires MDM (Medical Decision Making) complexity scoring in the scribe workflow to support accurate billing.',
  currentBehavior:
    'MDM service is not enabled for Primary Care East; scribe notes do not include MDM complexity indicators.',
  expectedBehavior:
    'MDM service should be enabled at the clinic level with complexity scoring integrated into scribe output.',
  acceptanceCriteria: [
    'MDM service toggle is available and enabled for Primary Care East',
    'Scribe output includes MDM complexity level',
  ],
  generatedAt: '2025-05-21T11:00:00Z',
}

export const pb001DemoPrd: PRD = {
  problem:
    'Speech-to-text accuracy degrades when patients speak with non-American English accents, particularly South Asian and Middle Eastern accents. This affects clinical note quality and requires manual correction by physicians.',
  currentBehavior:
    'The STT service (Azure Cognitive Services) processes all audio through a single en-US model regardless of clinic configuration. Accent adaptation is not enabled.',
  expectedBehavior:
    'STT should use accent-adaptive models configurable at the clinic level. Neurology Center should be able to select en-IN or en-GB models independently.',
  acceptanceCriteria: [
    'Clinic-level STT model selection is available in the Hierarchy config panel',
    'Neurology Center can select from at least 3 English accent variants',
    'Existing recordings are not reprocessed',
    'Change is auditable in the artifact timeline',
  ],
  generatedAt: '2025-05-23T09:14:00Z',
}

export const seedHierarchy: HierarchyNode = {
  id: 'medgroup-partners',
  type: 'contractor',
  name: 'MedGroup Partners',
  children: [
    {
      id: 'boston-general-campus',
      type: 'site',
      name: 'Boston General Campus',
      location: 'Boston, MA',
      children: [
        {
          id: 'cardiology-associates',
          type: 'clinic',
          name: 'Cardiology Associates',
          children: [
            {
              id: 'dr-sarah-chen',
              type: 'doctor',
              name: 'Dr. Sarah Chen',
              children: [],
              modules: inheritModules,
            },
            {
              id: 'dr-marcus-webb',
              type: 'doctor',
              name: 'Dr. Marcus Webb',
              children: [],
              modules: inheritModules,
            },
            {
              id: 'dr-elena-vasquez',
              type: 'doctor',
              name: 'Dr. Elena Vasquez',
              children: [],
              modules: inheritModules,
            },
          ],
          modules: defaultModulesEnabled,
        },
        {
          id: 'neurology-center',
          type: 'clinic',
          name: 'Neurology Center',
          children: [
            {
              id: 'dr-james-okonkwo',
              type: 'doctor',
              name: 'Dr. James Okonkwo',
              children: [],
              modules: inheritModules,
            },
            {
              id: 'dr-priya-sharma',
              type: 'doctor',
              name: 'Dr. Priya Sharma',
              children: [],
              modules: inheritModules,
            },
          ],
          modules: {
            intake: { enabled: true, services: { stt: true, tts: true, personas: true } },
            scribe: { enabled: true, services: { stt: true, mdm: true, summarization: true } },
            billing: { enabled: false, services: { coding: false, mdm: false } },
          },
        },
      ],
      modules: defaultModulesEnabled,
    },
    {
      id: 'cambridge-health-network',
      type: 'site',
      name: 'Cambridge Health Network',
      location: 'Cambridge, MA',
      children: [
        {
          id: 'primary-care-east',
          type: 'clinic',
          name: 'Primary Care East',
          children: [
            {
              id: 'dr-amir-hassan',
              type: 'doctor',
              name: 'Dr. Amir Hassan',
              children: [],
              modules: inheritModules,
            },
            {
              id: 'dr-lily-foster',
              type: 'doctor',
              name: 'Dr. Lily Foster',
              children: [],
              modules: inheritModules,
            },
            {
              id: 'dr-noah-kim',
              type: 'doctor',
              name: 'Dr. Noah Kim',
              children: [],
              modules: inheritModules,
            },
          ],
          modules: inheritModules,
        },
        {
          id: 'oncology-suite',
          type: 'clinic',
          name: 'Oncology Suite',
          children: [
            {
              id: 'dr-anita-patel',
              type: 'doctor',
              name: 'Dr. Anita Patel',
              children: [],
              modules: inheritModules,
            },
            {
              id: 'dr-robert-finch',
              type: 'doctor',
              name: 'Dr. Robert Finch',
              children: [],
              modules: inheritModules,
            },
          ],
          modules: {
            intake: { enabled: true, services: { stt: true, tts: true, personas: true } },
            scribe: {
              enabled: true,
              services: { stt: false, mdm: true, summarization: true },
            },
            billing: { enabled: true, services: { coding: true, mdm: true } },
          },
        },
      ],
      modules: defaultModulesEnabled,
    },
  ],
  modules: defaultModulesEnabled,
}

export const seedArtifacts: Artifact[] = [
  {
    id: 'PB-001',
    type: 'bug_idea',
    title: 'STT drops accent mid-sentence at Neurology Center',
    description:
      'Speech-to-text accuracy degrades when patients speak with non-American English accents during Neurology Center intake calls.',
    status: 'submitted',
    submittedBy: { name: 'Alex Rivera', role: 'fellow' },
    context: {
      contractorId: 'medgroup-partners',
      siteId: 'boston-general-campus',
      clinicId: 'neurology-center',
    },
    timeline: [
      {
        id: 'evt-pb001-1',
        type: 'created',
        actor: { name: 'Alex Rivera', role: 'fellow' },
        timestamp: '2025-05-23T08:00:00Z',
        payload: { status: 'submitted' },
      },
    ],
    createdAt: '2025-05-23T08:00:00Z',
    updatedAt: '2025-05-23T08:00:00Z',
  },
  {
    id: 'PB-002',
    type: 'bug_idea',
    title: 'Billing summary missing CPT codes',
    description:
      'Billing summaries are omitting CPT codes for documented procedures, causing claim rejections.',
    status: 'in_dev',
    submittedBy: { name: 'Jordan Lee', role: 'fellow' },
    assignedTo: 'dev',
    context: {
      contractorId: 'medgroup-partners',
      siteId: 'boston-general-campus',
      clinicId: 'cardiology-associates',
    },
    prd: pb002Prd,
    timeline: [
      {
        id: 'evt-pb002-1',
        type: 'created',
        actor: { name: 'Jordan Lee', role: 'fellow' },
        timestamp: '2025-05-18T10:00:00Z',
        payload: { status: 'submitted' },
      },
      {
        id: 'evt-pb002-2',
        type: 'status_change',
        actor: { name: 'Dr. Maya Singh', role: 'clinical' },
        timestamp: '2025-05-19T09:00:00Z',
        payload: { from: 'submitted', to: 'in_clinical' },
      },
      {
        id: 'evt-pb002-3',
        type: 'prd_attached',
        actor: { name: 'Dr. Maya Singh', role: 'clinical' },
        timestamp: '2025-05-20T14:30:00Z',
        payload: { artifactId: 'PB-002' },
      },
      {
        id: 'evt-pb002-4',
        type: 'status_change',
        actor: { name: 'Dr. Maya Singh', role: 'clinical' },
        timestamp: '2025-05-20T15:00:00Z',
        payload: { from: 'in_clinical', to: 'in_dev' },
      },
    ],
    createdAt: '2025-05-18T10:00:00Z',
    updatedAt: '2025-05-20T15:00:00Z',
  },
  {
    id: 'PB-003',
    type: 'bug_idea',
    title: "Intake persona doesn't greet in Spanish",
    description:
      'The default intake persona does not offer a Spanish greeting when patient language preference is set to Spanish.',
    status: 'resolved',
    submittedBy: { name: 'Alex Rivera', role: 'fellow' },
    assignedTo: 'dev',
    context: {
      contractorId: 'medgroup-partners',
      siteId: 'cambridge-health-network',
      clinicId: 'primary-care-east',
    },
    timeline: [
      {
        id: 'evt-pb003-1',
        type: 'created',
        actor: { name: 'Alex Rivera', role: 'fellow' },
        timestamp: '2025-05-10T11:00:00Z',
        payload: { status: 'submitted' },
      },
      {
        id: 'evt-pb003-2',
        type: 'status_change',
        actor: { name: 'Dr. Maya Singh', role: 'clinical' },
        timestamp: '2025-05-11T09:00:00Z',
        payload: { from: 'submitted', to: 'in_clinical' },
      },
      {
        id: 'evt-pb003-3',
        type: 'status_change',
        actor: { name: 'Dr. Maya Singh', role: 'clinical' },
        timestamp: '2025-05-12T10:00:00Z',
        payload: { from: 'in_clinical', to: 'in_dev' },
      },
      {
        id: 'evt-pb003-4',
        type: 'status_change',
        actor: { name: 'Sam Chen', role: 'dev' },
        timestamp: '2025-05-15T14:00:00Z',
        payload: { from: 'in_dev', to: 'in_review' },
      },
      {
        id: 'evt-pb003-5',
        type: 'status_change',
        actor: { name: 'Alex Rivera', role: 'fellow' },
        timestamp: '2025-05-16T11:00:00Z',
        payload: { from: 'in_review', to: 'resolved' },
      },
    ],
    createdAt: '2025-05-10T11:00:00Z',
    updatedAt: '2025-05-16T11:00:00Z',
  },
  {
    id: 'PB-004',
    type: 'persona_request',
    title: "New intake persona for Oncology Suite — Dr. Patel's patients",
    description:
      'Request a specialized intake persona tuned for oncology patient workflows at Oncology Suite.',
    status: 'submitted',
    submittedBy: { name: 'Dr. Maya Singh', role: 'clinical' },
    context: {
      contractorId: 'medgroup-partners',
      siteId: 'cambridge-health-network',
      clinicId: 'oncology-suite',
      doctorId: 'dr-anita-patel',
    },
    timeline: [
      {
        id: 'evt-pb004-1',
        type: 'created',
        actor: { name: 'Dr. Maya Singh', role: 'clinical' },
        timestamp: '2025-05-22T13:00:00Z',
        payload: { status: 'submitted' },
      },
    ],
    createdAt: '2025-05-22T13:00:00Z',
    updatedAt: '2025-05-22T13:00:00Z',
  },
  {
    id: 'PB-005',
    type: 'persona_request',
    title: 'Update Cardiology persona tone to be more formal',
    description:
      'Cardiology Associates intake persona should use a more formal tone consistent with specialist practice expectations.',
    status: 'in_dev',
    submittedBy: { name: 'Dr. Maya Singh', role: 'clinical' },
    assignedTo: 'dev',
    context: {
      contractorId: 'medgroup-partners',
      siteId: 'boston-general-campus',
      clinicId: 'cardiology-associates',
    },
    timeline: [
      {
        id: 'evt-pb005-1',
        type: 'created',
        actor: { name: 'Dr. Maya Singh', role: 'clinical' },
        timestamp: '2025-05-14T09:00:00Z',
        payload: { status: 'submitted' },
      },
      {
        id: 'evt-pb005-2',
        type: 'status_change',
        actor: { name: 'Dr. Maya Singh', role: 'clinical' },
        timestamp: '2025-05-15T10:00:00Z',
        payload: { from: 'submitted', to: 'in_clinical' },
      },
      {
        id: 'evt-pb005-3',
        type: 'status_change',
        actor: { name: 'Dr. Maya Singh', role: 'clinical' },
        timestamp: '2025-05-16T11:00:00Z',
        payload: { from: 'in_clinical', to: 'in_dev' },
      },
    ],
    createdAt: '2025-05-14T09:00:00Z',
    updatedAt: '2025-05-16T11:00:00Z',
  },
  {
    id: 'PB-006',
    type: 'persona_request',
    title: 'Pediatric intake persona — Boston General',
    description:
      'Deploy a pediatric-friendly intake persona for Boston General Campus primary care workflows.',
    status: 'deployed',
    submittedBy: { name: 'Dr. Maya Singh', role: 'clinical' },
    assignedTo: 'dev',
    context: {
      contractorId: 'medgroup-partners',
      siteId: 'boston-general-campus',
      clinicId: 'primary-care-east',
    },
    timeline: [
      {
        id: 'evt-pb006-1',
        type: 'created',
        actor: { name: 'Dr. Maya Singh', role: 'clinical' },
        timestamp: '2025-04-28T10:00:00Z',
        payload: { status: 'submitted' },
      },
      {
        id: 'evt-pb006-2',
        type: 'status_change',
        actor: { name: 'Dr. Maya Singh', role: 'clinical' },
        timestamp: '2025-04-29T09:00:00Z',
        payload: { from: 'submitted', to: 'in_clinical' },
      },
      {
        id: 'evt-pb006-3',
        type: 'status_change',
        actor: { name: 'Dr. Maya Singh', role: 'clinical' },
        timestamp: '2025-05-01T10:00:00Z',
        payload: { from: 'in_clinical', to: 'in_dev' },
      },
      {
        id: 'evt-pb006-4',
        type: 'status_change',
        actor: { name: 'Sam Chen', role: 'dev' },
        timestamp: '2025-05-05T14:00:00Z',
        payload: { from: 'in_dev', to: 'in_review' },
      },
      {
        id: 'evt-pb006-5',
        type: 'status_change',
        actor: { name: 'Dr. Maya Singh', role: 'clinical' },
        timestamp: '2025-05-08T11:00:00Z',
        payload: { from: 'in_review', to: 'resolved' },
      },
      {
        id: 'evt-pb006-6',
        type: 'status_change',
        actor: { name: 'Sam Chen', role: 'dev' },
        timestamp: '2025-05-10T09:00:00Z',
        payload: { from: 'resolved', to: 'deployed' },
      },
    ],
    createdAt: '2025-04-28T10:00:00Z',
    updatedAt: '2025-05-10T09:00:00Z',
  },
  {
    id: 'PB-007',
    type: 'client_change_request',
    title: 'Request to enable Billing module at Cambridge Health Network',
    description:
      'MedGroup Partners requests enabling the Billing module across all clinics at Cambridge Health Network.',
    status: 'submitted',
    submittedBy: { name: 'Taylor Morgan', role: 'client' },
    context: {
      contractorId: 'medgroup-partners',
      siteId: 'cambridge-health-network',
    },
    timeline: [
      {
        id: 'evt-pb007-1',
        type: 'created',
        actor: { name: 'Taylor Morgan', role: 'client' },
        timestamp: '2025-05-23T07:30:00Z',
        payload: { status: 'submitted' },
      },
    ],
    createdAt: '2025-05-23T07:30:00Z',
    updatedAt: '2025-05-23T07:30:00Z',
  },
  {
    id: 'PB-008',
    type: 'client_change_request',
    title: 'Add MDM service to Primary Care East',
    description:
      'Enable MDM complexity scoring in the scribe workflow for Primary Care East clinic.',
    status: 'in_clinical',
    submittedBy: { name: 'Taylor Morgan', role: 'client' },
    context: {
      contractorId: 'medgroup-partners',
      siteId: 'cambridge-health-network',
      clinicId: 'primary-care-east',
    },
    prd: pb008PartialPrd,
    timeline: [
      {
        id: 'evt-pb008-1',
        type: 'created',
        actor: { name: 'Taylor Morgan', role: 'client' },
        timestamp: '2025-05-20T08:00:00Z',
        payload: { status: 'submitted' },
      },
      {
        id: 'evt-pb008-2',
        type: 'status_change',
        actor: { name: 'Dr. Maya Singh', role: 'clinical' },
        timestamp: '2025-05-21T09:00:00Z',
        payload: { from: 'submitted', to: 'in_clinical' },
      },
      {
        id: 'evt-pb008-3',
        type: 'prd_attached',
        actor: { name: 'Dr. Maya Singh', role: 'clinical' },
        timestamp: '2025-05-21T11:00:00Z',
        payload: { artifactId: 'PB-008' },
      },
    ],
    createdAt: '2025-05-20T08:00:00Z',
    updatedAt: '2025-05-21T11:00:00Z',
  },
  {
    id: 'PB-009',
    type: 'client_change_request',
    title: 'Disable TTS on Neurology Center intake',
    description:
      'Request to disable text-to-speech on Neurology Center intake due to patient preference and noise concerns.',
    status: 'resolved',
    submittedBy: { name: 'Taylor Morgan', role: 'client' },
    context: {
      contractorId: 'medgroup-partners',
      siteId: 'boston-general-campus',
      clinicId: 'neurology-center',
    },
    timeline: [
      {
        id: 'evt-pb009-1',
        type: 'created',
        actor: { name: 'Taylor Morgan', role: 'client' },
        timestamp: '2025-05-12T10:00:00Z',
        payload: { status: 'submitted' },
      },
      {
        id: 'evt-pb009-2',
        type: 'status_change',
        actor: { name: 'Dr. Maya Singh', role: 'clinical' },
        timestamp: '2025-05-13T09:00:00Z',
        payload: { from: 'submitted', to: 'in_clinical' },
      },
      {
        id: 'evt-pb009-3',
        type: 'status_change',
        actor: { name: 'Dr. Maya Singh', role: 'clinical' },
        timestamp: '2025-05-14T10:00:00Z',
        payload: { from: 'in_clinical', to: 'in_dev' },
      },
      {
        id: 'evt-pb009-4',
        type: 'status_change',
        actor: { name: 'Sam Chen', role: 'dev' },
        timestamp: '2025-05-17T14:00:00Z',
        payload: { from: 'in_dev', to: 'in_review' },
      },
      {
        id: 'evt-pb009-5',
        type: 'status_change',
        actor: { name: 'Taylor Morgan', role: 'client' },
        timestamp: '2025-05-19T11:00:00Z',
        payload: { from: 'in_review', to: 'resolved' },
      },
    ],
    createdAt: '2025-05-12T10:00:00Z',
    updatedAt: '2025-05-19T11:00:00Z',
  },
]
