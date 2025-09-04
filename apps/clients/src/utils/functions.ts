/**
 * Helpers functions
 */

import { SqlService } from '@app/sql';
import { ClientProxy } from '@nestjs/microservices';
import { Client, Prisma } from '@prisma/client';
import { collectSportUids } from 'apps/gateway/common/functions/sports.utils';
import * as moment from 'moment';
import { firstValueFrom } from 'rxjs';

/**
 * Function that return the remaining time receiving an expiration datetime
 *
 * @param expirationDate The moment when the event expire
 * @returns The remaining time
 */
const remainingTime = (expirationDate: Date) => {
  const now = moment();
  console.log(`Now => `, now);

  const expiresAt = moment(expirationDate);
  console.log(`expiresAt => `, expiresAt);

  const diff = expiresAt.diff(now, 'seconds');

  if (diff <= 0) {
    return 'Session expired !!';
  }

  const hours = Math.floor(diff / 3600);
  const minutes = Math.floor((diff % 3600) / 60);
  const seconds = diff % 60;

  // Legible format
  return `${hours} ${hours > 1 ? 'hours' : 'hour'}, ${minutes} ${minutes > 1 ? 'minutes' : 'minute'} and ${seconds} ${seconds > 1 ? 'seconds' : 'second'}`;
};

/**
 * Posible info or moments to get an specific configuracion for a client
 */
enum usedForActionsEnum {
  Profile = 'Profile',
  Combinations = 'Combinations',
  Events = 'Events',
  Sports = 'Sports',
  TicketUsers = 'TicketUsers', // Required data for ticket users or non session users
}

/**
 * Function that look for the right config to use for a client or general
 *
 * This config is for: combinations, sports and bettypes, and validations so will used in:
 *   + finishing bet (for check combinations) - Combinations
 *   + get client profile (sports, bettypes, combinations) - Profile
 *   + order events outcomes (bettypes) - Events
 *   + get events and frontend (sports) - Sports
 *   + validate non session users bets info - TicketUsers
 *
 * The logic to obtain a client config is like follow:
 *  1 - First look at client inherits from (another client config)
 *      - while a client inherits from another, search recursively
 *  2 - If not config, look at the client profile config
 *  3 - If not config look for general configuration
 *  4 - Else use nothing
 *
 * @param prisma The prisma object for database access
 * @param client The client for which your configure is being sought
 * @param usedFor The action when use this config
 */
const getClientConfig = async (
  prisma: SqlService,
  client: Client | null,
  usedFor: usedForActionsEnum = usedForActionsEnum.Profile,
) => {
  console.log(`Looking for client config for ${usedFor} action`);

  // Function to search config into general config
  const searchIntoGeneralConfig = async (
    prisma: SqlService,
    usedFor: usedForActionsEnum,
  ) => {
    console.log(`Collecting info for ${usedFor} from => Generals`);

    let configs = ['combinations'];
    switch (usedFor) {
      case usedForActionsEnum.TicketUsers:
        configs = ['ticket-users-info'];
        break;
      case usedForActionsEnum.Combinations:
        configs = ['combinations'];
        break;
      case usedForActionsEnum.Events:
        configs = ['bettypes'];
        break;
      case usedForActionsEnum.Profile:
      default:
        configs = ['combinations', 'sports', 'bettypes'];
    }

    console.log(`configs => `, configs);

    const generalConfig = await prisma.general.findMany({
      where: {
        config: {
          in: configs,
        },
      },
    });

    if (generalConfig.length > 0) {
      const generalSettings = {};
      generalConfig.forEach(
        (config) => (generalSettings[config.config] = config.settings),
      );
      return generalSettings;
    }
    return null;
  };

  // Si no hay cliente, buscar directamente en la configuración general
  if (!client) {
    console.log('No client provided, searching only in general config...');

    const config = await searchIntoGeneralConfig(prisma, usedFor);
    console.log(`Returned from general config => `, config);

    if (config && Object.values(config).filter((v) => v).length > 0) {
      return config;
    }

    return null;
  }

  // 1. Buscar recursivamente en inherits_from_id
  const visited = new Set<number>();

  const searchIntoClientHierarchy = async (
    prisma: SqlService,
    clientId: number,
    usedFor: usedForActionsEnum,
    visited = new Set<number>(),
  ): Promise<any> => {
    if (visited.has(clientId)) {
      return null;
    }
    visited.add(clientId);

    // Obtener el cliente actual con su perfil
    const currentClient = await prisma.client.findUnique({
      where: {
        id: clientId,
        status: true,
      },
      include: { profile: true },
    });

    console.log(
      `Client inherits_from_id => `,
      currentClient.profile?.inherits_from_id,
    );

    if (!currentClient?.profile?.inherits_from_id) {
      return currentClient?.profile
        ? extractConfigFromProfile(currentClient.profile, usedFor)
        : null;
    }

    // Buscar recursivamente en el cliente padre
    return await searchIntoClientHierarchy(
      prisma,
      currentClient.profile.inherits_from_id,
      usedFor,
      visited,
    );
  };

  let config = await searchIntoClientHierarchy(
    prisma,
    client.id,
    usedFor,
    visited,
  );
  console.log(`Returned from client hierarchy => `, config);

  if (config && Object.values(config).filter((v) => v).length > 0) {
    return config;
  }

  // 2. Si no hay config en la herencia, buscar en el perfil del cliente actual
  console.log(`Buscando en el perfil del cliente ...`);

  // Obtener el cliente actual con su perfil
  const currentClient = await prisma.client.findUnique({
    where: {
      id: client.id,
      status: true,
    },
    include: { profile: true },
  });

  const searchIntoClientProfile = (currentClient) => {
    if (currentClient?.profile) {
      return extractConfigFromProfile(currentClient.profile, usedFor);
    }
  };

  config = searchIntoClientProfile(currentClient);
  console.log(`Returned from client profile => `, config);

  if (config && Object.values(config).filter((v) => v).length > 0) {
    return config;
  }

  // 3. Si no hay config en el perfil, buscar en la configuración general
  console.log(`Looking from general settings ...`);

  config = await searchIntoGeneralConfig(prisma, usedFor);
  console.log(`Returned from general config => `, config);

  if (config && Object.values(config).filter((v) => v).length > 0) {
    return config;
  }

  // 4. Si no hay nada, retornar null
  return null;
};

// Helper for extract the right config from profile by the action for
function extractConfigFromProfile(profile: any, usedFor: usedForActionsEnum) {
  console.log(`Collecting info for ${usedFor} from => `, profile);

  switch (usedFor) {
    // For get the required non sessions user info to validate when bet
    case usedForActionsEnum.TicketUsers:
      return {
        ticketUserInfo: profile.ticket_users_info || null,
      };
    // For get the combinations of bettypes by sports when bet
    case usedForActionsEnum.Combinations:
      return {
        combinations: profile.combinations || null,
      };
    // For get the bettypes order into events
    case usedForActionsEnum.Events:
      return {
        bettypes: profile.bettypesUids || null,
      };
    // For get the sports order for client
    case usedForActionsEnum.Sports:
      return {
        sports: profile.sportsUids || null,
      };
    case usedForActionsEnum.Profile:
    default:
      return {
        sports: profile.sportsUids || null,
        bettypes: profile.bettypesUids || null,
        combinations: profile.combinations || null,
      };
  }
}

/**
 * Enrich sports information with sports name
 */
const EnrichSportsInfo = (sportsMap, sportsUids: Prisma.JsonValue) => {
  console.log(`Enriching sports ...`, sportsUids);

  let sportsUidsArr: any[] = [];
  if (Array.isArray(sportsUids)) {
    sportsUidsArr = sportsUids;
  } else if (typeof sportsUids === 'string') {
    try {
      const parsed = JSON.parse(sportsUids);
      if (Array.isArray(parsed)) {
        sportsUidsArr = parsed;
      }
    } catch {
      sportsUidsArr = [];
    }
  }
  return sportsUidsArr.map((sport) => ({
    uid: sport['uid'],
    name: sportsMap.get(sport['uid'])?.name || 'Unknown Sport',
    order: sport['order'],
    active: sport['active'],
  }));
};

/**
 * Enrich bettypes information with sports name
 */
const EnrichBettypesInfo = async (
  sportsMap,
  bettypesUids: Prisma.JsonValue,
  prisma: SqlService,
) => {
  if (!bettypesUids) bettypesUids = {};
  console.log(`Enriching bettypes ...`, bettypesUids);

  const bettypesUidsArr = Object.values(bettypesUids)
    .flat()
    .map((bt) => bt['uid']);

  let bettypesMap = new Map();
  if (bettypesUidsArr.length > 0) {
    const bettypes = await prisma.betType.findMany({
      where: {
        uid: {
          in: bettypesUidsArr,
        },
        active: true,
      },
    });

    // Create a map for easy lookup
    bettypesMap = new Map(bettypes.map((bt) => [bt.uid, bt]));
  }

  return (
    bettypesUids &&
    Object.entries(bettypesUids).reduce((acc, [sportId, betTypes]) => {
      if (sportsMap.has(sportId)) {
        acc[sportId] = {
          name: sportsMap.get(sportId).name,
          betTypes: betTypes.map((betType) => {
            const bettypeName =
              bettypesMap.get(betType.uid)?.name || `Unknown bettype`;
            return {
              name: bettypeName,
              ...betType,
            };
          }),
        };
      }
      return acc;
    }, {})
  );
};

/**
 * Enrich combinations information with sports name
 */
const EnrichCombinationsInfo = (sportsMap, combinations: Prisma.JsonValue) => {
  console.log(`Enriching combinations ...`);

  return (
    combinations &&
    Object.entries(combinations).reduce((acc, [sportId, combinations]) => {
      if (sportsMap.has(sportId)) {
        acc[sportId] = {
          name: sportsMap.get(sportId).name,
          combinations,
        };
      }
      return acc;
    }, {})
  );
};

/**
 * Return the config for client enriched with sports name and bettypes anames in each case
 * Support when the client is null, that means the user who bet is a ticket user (with no session)
 */
const EnrichedConfig = async (
  prisma: SqlService,
  client: Client | null,
  usedFor: usedForActionsEnum = usedForActionsEnum.Profile,
  backendNats: ClientProxy,
) => {
  const clientConfig = await getClientConfig(prisma, client, usedFor);

  // Get all unique sport UIDs
  const sportUids = Array.from(
    collectSportUids({
      combinations: clientConfig?.combinations,
      bettypesUids: clientConfig?.bettypes,
      sportsUids: clientConfig?.sports,
    }),
  );

  // If we have sports to validate, get their info from backend
  let sportsMap = new Map();
  if (sportUids.length > 0) {
    console.log(`Looking for sports at backend ...`);

    const sportsResponse = await firstValueFrom(
      backendNats.send('SportListAll', {
        uid: sportUids,
      }),
    );

    // Create a map for easy lookup
    sportsMap = new Map(sportsResponse.list.map((sport) => [sport._id, sport]));
  }

  return {
    combinations: clientConfig?.combinations
      ? EnrichCombinationsInfo(sportsMap, clientConfig?.combinations)
      : {},
    sports: clientConfig?.sports
      ? EnrichSportsInfo(sportsMap, clientConfig?.sports)
      : [],
    bettypes: clientConfig?.bettypes
      ? await EnrichBettypesInfo(sportsMap, clientConfig?.bettypes, prisma)
      : {},
  };
};

export default {
  remainingTime,
  usedForActionsEnum,
  EnrichSportsInfo,
  EnrichBettypesInfo,
  EnrichCombinationsInfo,
  EnrichedConfig,
  getClientConfig,
};
