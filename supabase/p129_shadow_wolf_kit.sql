-- Night Watch (d4): the Shadow Wolf fought with snake moves (venom). Give it wolf moves like the offline copy.
update public.missions set enemy_kit = 'beast' where id = 'd4' and enemy_kit = 'snake';
