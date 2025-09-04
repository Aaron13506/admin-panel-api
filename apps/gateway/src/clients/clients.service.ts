/**
 * Service for separate the clients logic
 */

import { Inject, Injectable } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { CreateClientDto } from 'apps/clients/src/entities/client.dto';
import { UpdateClientDto } from 'apps/clients/src/entities/client.update.dto';
import { CreateClientProfileDto } from 'apps/clients/src/entities/clientProfile.dto';
import { OperateUserWalletDto } from 'apps/clients/src/entities/user.wallet.op.dto';
import { AuthenticateUserDto } from 'apps/clients/src/interfaces/auth';

@Injectable()
export class ClientsGatewayService {
  constructor(@Inject('CLIENTS_SERVICE') private clients: ClientProxy) {}

  /**
   * Call to client microservice method for get all clients
   *
   * @param query The query parameters
   */
  clientsFindAll(query: object) {
    return this.clients.send('clients.list', query);
  }

  /**
   * Call to client microservice method for create a new client
   *
   * @param client: CreateClientDto The new client data
   */
  createClient(client: CreateClientDto) {
    return this.clients.send('clients.create', client);
  }

  /**
   * Call to client microservice method for get a client
   *
   * @param clientUid: string The client uid
   */
  clientsFindOne(clientUid: string) {
    return this.clients.send('clients.show', clientUid);
  }

  /**
   * Call to client microservice method for update a client
   *
   * @param clientUid: string The client uid
   * @param updateData The data to update
   */
  clientsUpdate(clientUid: string, updateData: UpdateClientDto) {
    return this.clients.send('clients.update', { clientUid, updateData });
  }

  /**
   * Call to client microservice method for remove a client
   *
   * @param clientUid: string The client uid
   */
  clientsDestroy(clientUid: string) {
    return this.clients.send('clients.destroy', clientUid);
  }

  /**
   * Call to client microservice method for show a client profile
   *
   * @param clientUid: string The client uid
   */
  clientsGetProfile(clientUid: string) {
    return this.clients.send('clients.getProfile', clientUid);
  }

  /**
   * Call to client microservice method for show a client users list
   *
   * @param clientUid: string The client uid
   */
  clientsGetUsers(clientUid: string) {
    return this.clients.send('clients.getUsers', clientUid);
  }

  /**
   * Call to client microservice method for update a client profile
   *
   * @param updateData: CreateClientProfileDto The client profile Dto
   * @param clientUid: string The client uid
   */
  clientsUpdateProfile(updateData: CreateClientProfileDto) {
    return this.clients.send('clients.updateProfile', updateData);
  }

  /**
   * Call to a microservice method for authenticate a client user
   *
   * @param authData: AuthenticateUserDto The user authentication data
   */
  clientsAuthenticateUser(authData: AuthenticateUserDto) {
    return this.clients.send('clients.authenticate.clientuser', authData);
  }

  /**
   * Call to a microservice method for validate a client user session token
   *
   * @param token: string The user session token
   */
  validateClientUserToken(token: string) {
    return this.clients.send('clients.validate.user.session.token', { token });
  }

  /**
   * Call to a microservice method for invalidate a client user session token
   *
   * @param token: string The user session token
   */
  invalidateClientUserToken(token: string) {
    return this.clients.send('clients.invalidate.user.session.token', {
      token,
    });
  }

  /**
   * Call to a microservice method for read the wallet balance of a client user
   *
   * @param data: AuthenticateUserDto The client_uuid and user token
   */
  readUserClientWalletBalance(data: AuthenticateUserDto) {
    return this.clients.send('clients.user.wallet.balance', data);
  }

  /**
   * Call to a microservice method for increase the wallet balance of a client user
   *
   * @param data: OperateUserWalletDto The client_uuid and user token and amount to increase user wallet balance
   */
  creditUserClientWalletBalance(data: OperateUserWalletDto) {
    return this.clients.send('clients.user.wallet.credit', data);
  }

  /**
   * Call to a microservice method for decrease the wallet balance of a client user
   *
   * @param data: OperateUserWalletDto The client_uuid and user token and amount to decrease user wallet balance
   */
  debitUserClientWalletBalance(data: OperateUserWalletDto) {
    return this.clients.send('clients.user.wallet.debit', data);
  }

  /**
   * Clean the client users table data on database
   */
  cleanClientUsersTable() {
    return this.clients.send('clients.users.clean', {});
  }
}
