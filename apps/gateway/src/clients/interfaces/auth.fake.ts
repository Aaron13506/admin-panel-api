/**
 * Interface for params in fake authenticate endpoint
 */

enum UserTypeEnum {
  Agency = 'agency',
  Ticket = 'ticket',
}

export interface FakeAuthDto {
  token: string;
  type: UserTypeEnum;
  template?: string;
  name?: string;
}
