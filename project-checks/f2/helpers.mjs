export const FROM='2026-05-01T00:00:00Z';
export const TO='2026-05-08T00:00:00Z';

export function legacy(id,sequence,state='accepted',other={}) {
    return {tenant:'north',eventId:id+'-'+sequence,sequence,state,occurredAt:'2026-05-03T12:00:00Z',
        schema:1,data:{pickupId:id,site:'Depot A',parcel:'parcel-'+id,pickupTime:'2026-05-04T09:00:00Z'},...other};
}
