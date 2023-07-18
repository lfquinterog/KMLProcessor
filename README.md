# KML Processor
Gets the center and name of every polygon/circle (geofence) listed in corresponding KML file and generates an excel file with lat and lon of mentioned center, given name and allows to set a specified distance.
This excel file has the needed format for using in conjuction with zone creator tool.

To decide on output filename, use second parameter of "populateExcel" function on line #55
To set distance, set value of slength on line #47
Local KML file to use, specified on line #7

Program comes to a halt if there are routes included in KML file. The 'Polygon' and the 'Placemark' tags are not related to each other; that is, there is no relationship between them.
Remember 'Placemark' tag contains the names of the KML entities (polygons (circles are polygons) and routes) and if there is a route included, the lenght of polygons obtained and the length of names obtained is going to be different. Given there is no relationship, there is no way to make sure all polygons are displaying the right geofence name - or at least, I couldn't find one.
If the length of 'Polygon' and the 'Placemark' tags is the same, it means only polygons and circles are specified in KML file (namely, no routes).
Getting rid of routes in KML file is pretty simple process in PL.



