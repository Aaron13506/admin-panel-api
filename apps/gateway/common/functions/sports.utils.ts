/**
 * Helper GeneralController
 *
 * Function for extract sports Uids from parameters sports and bettypes
 *
 * @author rosellpp <rpupopolanco@gmail.com>
 * @copyright 2025 Ing. Rosell Pupo Polanco
 */

import { RpcException } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';

export function collectSportUids(params: {
  combinations?: any;
  bettypesUids?: any;
  sportsUids?: any;
}): Set<string> {
  // 1. Collet the unique sports uids
  const sportUidsSet = new Set<string>();

  // Add UIDs from combinations
  if (params.combinations && typeof params.combinations === 'object') {
    Object.keys(params.combinations).forEach((uid) => sportUidsSet.add(uid));
  }

  // Add UIDs from sportsUids
  if (params.sportsUids && Array.isArray(params.sportsUids)) {
    params.sportsUids.forEach((sport) => {
      if (sport['uid']) sportUidsSet.add(sport['uid']);
    });
  }

  // Add UIDs from bettypesUids
  if (params.bettypesUids && typeof params.bettypesUids === 'object') {
    Object.keys(params.bettypesUids).forEach((uid) => sportUidsSet.add(uid));
  }

  return sportUidsSet;
}

export async function validateAndMapSports(
  backendNats,
  params: { combinations?: any; bettypesUids?: any; sportsUids?: any },
  logger,
) {
  // 1. Collet the unique sports uids
  const sportUidsSet = collectSportUids(params);

  // If no sports to validate, return early
  if (sportUidsSet.size === 0) {
    return {
      validSports: new Map(),
      validBettypes: {},
      validCombinations: {},
      validSportsUids: [],
    };
  }

  try {
    // Get sports from backend to validate
    const sportsResponse = await firstValueFrom(
      backendNats.send('SportListAll', {
        uid: Array.from(sportUidsSet),
      }),
    );

    // Create a map of valid sports from backend response
    const validSports = new Map(
      sportsResponse['list'].map((sport) => [sport._id, sport.name]),
    );

    // Validate bettypesUids
    const validBettypes = params.bettypesUids
      ? Object.entries(params.bettypesUids).reduce(
          (acc, [sportId, betTypesList]) => {
            if (validSports.has(sportId)) {
              acc[sportId] = betTypesList;
              logger.debug(
                `Valid sport found for bettype: ${validSports.get(sportId)} (${sportId})`,
              );
            }
            return acc;
          },
          {},
        )
      : {};

    // Validate combinations
    const validCombinations = params.combinations
      ? Object.entries(params.combinations).reduce(
          (acc, [sportId, combinationList]) => {
            if (validSports.has(sportId)) {
              acc[sportId] = combinationList;
              logger.debug(
                `Valid sport found for combinations: ${validSports.get(sportId)} (${sportId})`,
              );
            }
            return acc;
          },
          {},
        )
      : {};

    // Validate sportsUids
    const validSportsUids = params.sportsUids
      ? params.sportsUids.filter((sport) => validSports.has(sport['uid']))
      : [];

    logger.debug('Sports validation results:', {
      totalSportsToValidate: sportUidsSet.size,
      validSportsCount: validSports.size,
      bettypesValidated: Object.keys(validBettypes).length,
      combinationsValidated: Object.keys(validCombinations).length,
      sportsUidsValidated: validSportsUids.length,
    });

    return {
      validSports,
      validBettypes,
      validCombinations,
      validSportsUids,
    };
  } catch (error) {
    logger.error('Error validating sports:', error);
    throw new RpcException({
      response: {
        message: 'Error validating sports configuration',
        statusCode: 400,
        fname: 'updateClientProfile',
      },
    });
  }
}
