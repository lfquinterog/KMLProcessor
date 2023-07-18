const DOMParser = require('xmldom').DOMParser;
const fs = require('fs');
const turf = require('@turf/turf');
const xlsx = require('xlsx');
//const booleanValid = require('@turf/boolean-valid');

const kml = new DOMParser().parseFromString(fs.readFileSync("ss.kml", 'utf8'));

const polygons = kml.getElementsByTagName('Polygon');
//const polygons = dom.getElementsByTagName('Placemark').filter(placemark => placemark.getElementsByTagName('Polygon').length > 0 || placemark.getElementsByTagName('Circle').length > 0);
const placemarks = kml.getElementsByTagName('Placemark');//Will allow to retrieve geofence name. Outside polygon tag
//console.log(placemarks[0].getElementsByTagName('name')[0]);

/* Program comes to a halt if there are routes included in the KML file. The 'Polygon' and the 'Placemark' tags are not related to each other; that is, there is no relationship between them.
Remember 'Placemark' tag contains the names of the KML entities (polygons (circles are polygons) and routes) and if there is a route included, the lenght of polygons obtained and the length of names obtained is going to be different. Given there is no relationship, there is no way to make sure all polygons are displaying the right geofence name - or at least, I couldn't find one.
If the length of 'Polygon' and the 'Placemark' tags is the same, it means only polygons and circles are specified in KML file (namely, no routes).
Getting rid of routes in KML file is pretty simple process in PL.
*/
if(polygons.length != placemarks.length){
    console.error('There is a route included in KML file!!!. Only Polygons and circles can be processed.' );
}
else {
    const centers = [];
    for (let i = 0; i < polygons.length; i++) {
        let zname = placemarks[i].getElementsByTagName('name')[0].textContent.trim();
        //zname = zname.split('-')[0];
        zname = zname.substr(0, zname.lastIndexOf("-"));//Gets rid of additional characters added to the name by PL


        const coordinates = polygons[i].getElementsByTagName('coordinates')[0].textContent.trim().split(/\s+/).map(coord => {
            const [lng, lat] = coord.split(',');
            return [parseFloat(lat),parseFloat(lng)];
        });
        //console.log(zname);
        //console.log(coordinates.length-1);//Triangles have 4 vertexes, because the initial point is also the last point
        if (coordinates.length-1 > 2){
            // Add the first coordinate as the last coordinate if it's not already the same. Seems to be happen with circles
            if (coordinates[0][0] !== coordinates[coordinates.length - 1][0] || coordinates[0][1] !== coordinates[coordinates.length - 1][1]) {
                coordinates.push(coordinates[0]);
            }
            const polygon = turf.polygon([coordinates]);
            const center = turf.centroid(polygon).geometry.coordinates;
            /*console.log(center);
            console.log(center[0]);
            console.log(center[1]);*/

            let slength = 0.25; 
            centers.push({Name:zname, Distance:slength , Lat:center[0], Lon:center[1]});
        }
        else {
            console.log('Zone called ' + zname + ' does not have at leats 3 sides.');
        }  
    }//End For
    //console.log(centers);
    populateExcel(centers, 'sjo.xlsx');

}//End else


function populateExcel(arrobj, filename) { //arrobj is an array of objects

    const workbook = xlsx.utils.book_new();
    const worksheet = xlsx.utils.json_to_sheet(arrobj);

    const range = xlsx.utils.decode_range(worksheet['!ref']);

    // Set number format for Lat column
    for (let i = range.s.r + 1; i <= range.e.r; i++) {
        const cellRef = xlsx.utils.encode_cell({ r: i, c: 2 });
        worksheet[cellRef].z = '0.0000000000000'; //13 decimal numbers provided the best accuracy
    }
    // Set number format for Lon column
    for (let i = range.s.r + 1; i <= range.e.r; i++) {
        const cellRef = xlsx.utils.encode_cell({ r: i, c: 3 });
        worksheet[cellRef].z = '0.0000000000000'; //13 decimal numbers provided the best accuracy
    }

    xlsx.utils.book_append_sheet(workbook, worksheet, 'Sheet1');
    xlsx.writeFile(workbook, filename);
    console.log('\nExcel file called \'' + filename + '\' has been succesfully created.');
}
