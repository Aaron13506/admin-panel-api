/**
 * GlobalErrorHandler for manage errors in the application
 */

import { HistoricalNatsService } from 'apps/historical/src/historical.service';

export class GlobalErrorHandler {
  static handle(
    errorContext: {
      statusCode: number;
      error: any;
      fname: string;
    },
    historicalService: HistoricalNatsService,
  ): void {
    console.error('**** Global Error Handler ****');
    console.error('Status:', errorContext.statusCode);
    console.error('Error:', errorContext.error);

    // Register on database
    if (historicalService) {
      console.log(
        `Registering error in historical service for status code ${errorContext.statusCode}`,
      );

      historicalService.registrar({
        operation_type: errorContext.fname ?? `error_global_handler`,
        details:
          errorContext.error.message || JSON.stringify(errorContext.error),
        observations: `Status Code: ${errorContext.error.statusCode}`,
        model_type: 'Error',
        model_id: null,
        extra_data: errorContext.error,
      });
    }
  }
}
