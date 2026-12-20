-- Add Karim Khattab personal website to the Pixo portfolio (works page).
insert into portfolio (title, image_url, link, category, sort_order)
select 'كريم خطاب', '/images/works/karim-khattab.jpg', 'https://www.karimkhattab.net', 'موقع شخصي لإعلامي — برامج وبودكاست ابن كارك', 0
where not exists (select 1 from portfolio where link = 'https://www.karimkhattab.net');
